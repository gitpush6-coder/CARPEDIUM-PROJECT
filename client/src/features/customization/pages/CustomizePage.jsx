import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import axios from 'axios';
import CustomizationBanner from '../components/CustomizationBanner.jsx';
import DesignUploadPreview from '../components/DesignUploadPreview.jsx';
import ProductCustomizationPanel from '../components/ProductCustomizationPanel.jsx';
import PageLoader from '../../../components/common/PageLoader.jsx';
import ApiErrorBanner from '../../../components/common/ApiErrorBanner.jsx';
import { catalogService } from '../../../services/catalogService.js';
import { normalizeProduct } from '../../../utils/normalizeProduct.js';
import { parseApiError } from '../../../utils/apiError.js';
import { syncAddToCart } from '../../../store/slices/cartSlice.js';
import { showToast } from '../../../store/slices/uiSlice.js';
import { resolveColorPreview } from '../../../utils/garmentColors.js';
import apiClient from '../../../services/apiClient.js';

const ALLOWED_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
];
const MAX_FILE_SIZE = 20 * 1024 * 1024;

function readCharge(mapObj, key) {
  if (!mapObj || !key) return 0;
  return Number(mapObj[key] || 0);
}

export default function CustomizePage() {
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();

  const initialSlug = searchParams.get('product');
  const initialSizeParam = searchParams.get('size');
  const initialColorParam = searchParams.get('color');
  const uploadType = ['image', 'pdf'].includes(searchParams.get('fileType'))
    ? searchParams.get('fileType')
    : 'any';
  const requestedReturnTo = searchParams.get('returnTo') || '';
  const returnTo = /^\/(catalog|product)\/[^/?#]+$/.test(requestedReturnTo)
    ? requestedReturnTo
    : '/shop';
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [placement, setPlacement] = useState('Front Center');
  const [printMethod, setPrintMethod] = useState('DTF High-Def');
  const [notes, setNotes] = useState('');

  const [elements, setElements] = useState([]);
  const [history, setHistory] = useState([[]]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [activeElementId, setActiveElementId] = useState(null);

  const [uploadProgress, setUploadProgress] = useState(null);
  const [fileError, setFileError] = useState('');

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setLoadError(null);
    setElements([]);
    setHistory([[]]);
    setHistoryIndex(0);
    setActiveElementId(null);
    setFileError('');
    setNotes('');

    catalogService
      .getAllProducts()
      .then(async (data) => {
        if (!active) return;
        const normalizedAll = (data?.items || []).map(normalizeProduct).filter(Boolean);
        let list = normalizedAll.filter((p) => p.customizable);
        let found = list.find((p) => p.slug === initialSlug) || normalizedAll.find((p) => p.slug === initialSlug) || null;
        if (!found && initialSlug) {
          try {
            const rawSingle = await catalogService.getProductBySlug(initialSlug);
            const single = normalizeProduct(rawSingle);
            if (single) {
              found = single;
              if (!list.some((p) => p.slug === single.slug)) {
                list = [single, ...list];
              }
            }
          } catch {
            // Fall through to first customizable item
          }
        }
        if (!active) return;
        setProducts(list);
        const resolved = found || list[0] || null;
        setSelectedProduct(resolved);
        if (resolved) {
          const matchedSize =
            initialSizeParam &&
            resolved.sizes.find((s) => s.toLowerCase() === initialSizeParam.toLowerCase());
          setSelectedSize(matchedSize || resolved.sizes[0] || '');
          const matchedColor =
            initialColorParam &&
            resolved.colors.find((c) => c.toLowerCase() === initialColorParam.toLowerCase());
          setSelectedColor(matchedColor || resolved.colors[0] || '');
          setPlacement(resolved.printPlacements[0] || 'Front Center');
          setPrintMethod(resolved.printMethods[0] || 'DTF High-Def');
        }
      })
      .catch((err) => {
        if (!active) return;
        setProducts([]);
        setLoadError(parseApiError(err, 'Unable to load customizable products.'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialSlug, initialSizeParam, initialColorParam]);

  const commitElements = (nextElements) => {
    const sliced = history.slice(0, historyIndex + 1);
    const updatedHistory = [...sliced, nextElements];
    setHistory(updatedHistory);
    setHistoryIndex(updatedHistory.length - 1);
    setElements(nextElements);
  };

  const handleUndo = () => {
    if (historyIndex <= 0) return;
    const prevIdx = historyIndex - 1;
    setHistoryIndex(prevIdx);
    setElements(history[prevIdx]);
  };

  const handleRedo = () => {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    setHistoryIndex(nextIdx);
    setElements(history[nextIdx]);
  };

  const handleSelectProduct = (slug) => {
    const found = products.find((p) => p.slug === slug);
    if (!found) return;
    setSelectedProduct(found);
    setSelectedSize(found.sizes[0] || '');
    setSelectedColor(found.colors[0] || '');
    setPlacement(found.printPlacements[0] || 'Front Center');
    setPrintMethod(found.printMethods[0] || 'DTF High-Def');
    setElements([]);
    setHistory([[]]);
    setHistoryIndex(0);
    setActiveElementId(null);
    setFileError('');
    setNotes('');
  };

  const handleFileSelect = async (file) => {
    setFileError('');

    if (!ALLOWED_TYPES.includes(file.type)) {
      setFileError('Unsupported file format. Please upload a PDF, PNG, JPG, WEBP, or SVG file.');
      return;
    }

    const isPdf = file.type === 'application/pdf';
    if ((uploadType === 'pdf' && !isPdf) || (uploadType === 'image' && isPdf)) {
      setFileError(uploadType === 'pdf' ? 'Please select a PDF file.' : 'Please select an image file.');
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setFileError('File exceeds the 20 MB limit.');
      return;
    }

    const previewUrl = isPdf ? null : URL.createObjectURL(file);

    let lowResWarning = '';
    if (previewUrl && file.type !== 'image/svg+xml') {
      await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          if (img.naturalWidth < 600 || img.naturalHeight < 600) {
            lowResWarning = `Low resolution detected (${img.naturalWidth}x${img.naturalHeight}px). 1200px+ recommended for crisp printing.`;
          }
          resolve();
        };
        img.onerror = resolve;
        img.src = previewUrl;
      });
    }

    try {
      setUploadProgress(0);
      let serverDesignId = null;
      const VERCEL_PROXY_THRESHOLD = 4 * 1024 * 1024;
      let usedPresigned = false;

      if (file.size > VERCEL_PROXY_THRESHOLD) {
        const presignRes = await apiClient.post('/designs/presign', {
          mimeType: file.type,
          fileSize: file.size,
          originalFilename: file.name,
        });
        const presignData = presignRes.data?.data;

        if (presignData?.mode === 'presigned' && presignData.uploadUrl) {
          usedPresigned = true;
          await axios.put(presignData.uploadUrl, file, {
            headers: presignData.requiredHeaders || { 'Content-Type': file.type },
            withCredentials: false,
            onUploadProgress: (evt) => {
              if (evt.total) {
                setUploadProgress(Math.min(95, Math.round((evt.loaded * 95) / evt.total)));
              }
            },
          });

          const completeRes = await apiClient.post('/designs/upload/complete', {
            presignToken: presignData.presignToken,
            originalFilename: file.name,
            productId: selectedProduct?._id || null,
            placement,
            printMethod,
            notes,
          });
          setUploadProgress(100);
          serverDesignId = completeRes.data?.data?.design?._id || null;
        }
      }

      if (!usedPresigned) {
        const formData = new FormData();
        formData.append('designFile', file);
        if (selectedProduct?._id) formData.append('productId', selectedProduct._id);
        formData.append('placement', placement);
        formData.append('printMethod', printMethod);
        formData.append('notes', notes);

        const res = await apiClient.post('/designs/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (evt) => {
            if (evt.total) {
              setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
            }
          },
        });
        serverDesignId = res.data?.data?.design?._id || null;
      }

      setUploadProgress(null);

      const newElement = {
        id: `el_${Date.now()}`,
        type: isPdf ? 'pdf' : 'image',
        designId: serverDesignId,
        name: file.name,
        size: file.size,
        mimeType: file.type,
        previewUrl,
        lowResWarning,
        x: 0,
        y: 0,
        scale: 1,
        rotation: 0,
        locked: false,
        zIndex: elements.length + 1,
      };
      commitElements([...elements, newElement]);
      setActiveElementId(newElement.id);
      dispatch(showToast({ message: `Uploaded ${file.name} securely` }));
    } catch (err) {
      setUploadProgress(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setFileError(err?.response?.data?.message || 'Failed to upload design to server.');
    }
  };

  const handleAddText = () => {
    const newText = {
      id: `txt_${Date.now()}`,
      type: 'text',
      text: 'CARPE DIEM',
      fontFamily: 'Inter, sans-serif',
      fontSize: 18,
      bold: true,
      italic: false,
      color: '#000000',
      textAlign: 'center',
      x: 0,
      y: 0,
      scale: 1,
      rotation: 0,
      locked: false,
      zIndex: elements.length + 1,
    };
    commitElements([...elements, newText]);
    setActiveElementId(newText.id);
  };

  const handleUpdateElement = (id, patch) => {
    setElements((prev) => prev.map((el) => (el.id === id ? { ...el, ...patch } : el)));
  };

  const handleDuplicateElement = (id) => {
    const source = elements.find((el) => el.id === id);
    if (!source) return;
    const copy = {
      ...source,
      id: `dup_${Date.now()}`,
      x: Math.min(40, source.x + 6),
      y: Math.min(40, source.y + 6),
      zIndex: elements.length + 1,
    };
    commitElements([...elements, copy]);
    setActiveElementId(copy.id);
  };

  const handleDeleteElement = async (id) => {
    const target = elements.find((el) => el.id === id);
    if (target?.designId) {
      try {
        await apiClient.delete(`/designs/${target.designId}`);
      } catch {
        // Ignore cleanup failure
      }
    }
    const next = elements.filter((el) => el.id !== id);
    commitElements(next);
    if (activeElementId === id) {
      setActiveElementId(next[next.length - 1]?.id || null);
    }
  };

  const handleReorderElement = (id, direction) => {
    const idx = elements.findIndex((el) => el.id === id);
    if (idx < 0) return;
    const targetIdx = direction === 'up' ? idx + 1 : idx - 1;
    if (targetIdx < 0 || targetIdx >= elements.length) return;
    const copy = [...elements];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    commitElements(copy.map((el, i) => ({ ...el, zIndex: i + 1 })));
  };

  const handleAutoFit = (id) => {
    handleUpdateElement(id, { x: 0, y: 0, scale: 1, rotation: 0 });
  };

  const handleCenterElement = (id, axis) => {
    handleUpdateElement(id, axis === 'x' ? { x: 0 } : { y: 0 });
  };

  const handleResetAll = () => {
    commitElements([]);
    setActiveElementId(null);
  };

  const pricingBreakdown = useMemo(() => {
    if (!selectedProduct) return null;
    const basePrice = selectedProduct.price;
    const hasCustom = elements.length > 0;
    const charges = selectedProduct.additionalCharges || {};
    const printMethodCharge = hasCustom ? readCharge(charges.printMethodCharges, printMethod) : 0;
    const placementCharge = hasCustom ? readCharge(charges.placementCharges, placement) : 0;
    return {
      basePrice,
      printMethodCharge,
      placementCharge,
      unitPrice: basePrice + printMethodCharge + placementCharge,
    };
  }, [selectedProduct, elements.length, printMethod, placement]);

  const handleAddToCart = async () => {
    if (!selectedProduct || !(Number(selectedProduct.price) > 0) || selectedProduct.inventory < 1) return;
    const primaryDesign = elements.find((el) => el.designId) || null;
    const designIds = [...new Set(elements.map((element) => element.designId).filter(Boolean))];
    const summaryName =
      primaryDesign?.name ||
      (elements.length > 0 ? `Custom Design (${elements.length} layers)` : null);

    const colorImage =
      resolveColorPreview(selectedProduct, selectedColor).resolvedImage || selectedProduct.image;

    const res = await dispatch(
      syncAddToCart({
        productId: selectedProduct.id,
        slug: selectedProduct.slug,
        title: selectedProduct.title,
        price: pricingBreakdown?.unitPrice ?? selectedProduct.price,
        image: colorImage,
        size: selectedSize || 'N/A',
        color: selectedColor || 'N/A',
        quantity: 1,
        customization:
          elements.length > 0
            ? {
                designId: primaryDesign?.designId || null,
                designIds,
                fileName: summaryName,
                placement,
                printMethod,
                notes: notes.trim(),
                elements: elements.map(({ previewUrl: _omit, ...rest }) => rest),
              }
            : null,
      })
    );

    if (syncAddToCart.fulfilled.match(res)) {
      dispatch(
        showToast({
          message:
            elements.length > 0
              ? `Saved custom ${selectedProduct.title} to bag`
              : `Saved ${selectedProduct.title} to bag`,
        })
      );
    } else {
      dispatch(
        showToast({
          message: res.payload || 'Unable to save custom product to bag',
          variant: 'error',
        })
      );
    }
  };

  return (
    <div>
      <CustomizationBanner />
      {isLoading ? (
        <PageLoader label="Loading customization studio..." />
      ) : loadError ? (
        <div className="mx-auto max-w-3xl px-4 py-12">
          <ApiErrorBanner error={loadError} />
        </div>
      ) : !selectedProduct ? (
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <p className="text-sm text-neutral-600">
            No customizable products available in MongoDB yet. Add a customizable product in the Admin Dashboard.
          </p>
          <Link
            to={returnTo}
            className="mt-5 inline-block bg-black px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white"
          >
            Back to Product
          </Link>
        </div>
      ) : (
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-5">
            <Link
              to={returnTo}
              className="mb-3 inline-block text-xs font-medium uppercase tracking-[0.12em] text-neutral-600 underline underline-offset-4 hover:text-black"
            >
              Back to Product
            </Link>
            <DesignUploadPreview
              product={selectedProduct}
              selectedColor={selectedColor}
              placement={placement}
              elements={elements}
              activeElementId={activeElementId}
              onSelectElement={setActiveElementId}
              onUpdateElement={handleUpdateElement}
              onAutoFit={handleAutoFit}
              onCenterElement={handleCenterElement}
            />
          </div>

          <div className="lg:col-span-7">
            <ProductCustomizationPanel
              products={products}
              selectedProduct={selectedProduct}
              onSelectProduct={handleSelectProduct}
              selectedSize={selectedSize}
              onSelectSize={setSelectedSize}
              selectedColor={selectedColor}
              onSelectColor={setSelectedColor}
              placement={placement}
              onSelectPlacement={setPlacement}
              printMethod={printMethod}
              onSelectPrintMethod={setPrintMethod}
              notes={notes}
              onNotesChange={setNotes}
              onFileSelect={handleFileSelect}
              uploadType={uploadType}
              onAddText={handleAddText}
              elements={elements}
              activeElementId={activeElementId}
              onSelectElement={setActiveElementId}
              onUpdateElement={handleUpdateElement}
              onDuplicateElement={handleDuplicateElement}
              onDeleteElement={handleDeleteElement}
              onReorderElement={handleReorderElement}
              canUndo={historyIndex > 0}
              canRedo={historyIndex < history.length - 1}
              onUndo={handleUndo}
              onRedo={handleRedo}
              onResetAll={handleResetAll}
              uploadProgress={uploadProgress}
              fileError={fileError}
              pricingBreakdown={pricingBreakdown}
              onAddToCart={handleAddToCart}
            />
          </div>
        </div>
      )}
    </div>
  );
}
