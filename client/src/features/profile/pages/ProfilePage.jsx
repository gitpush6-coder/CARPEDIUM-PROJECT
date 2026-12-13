import { useState, useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { User, LogOut, Package, MapPin, Trash2 } from 'lucide-react';
import { logoutUser, fetchCurrentUser } from '../../../store/slices/authSlice.js';
import Button from '../../../components/ui/Button.jsx';
import Input from '../../../components/ui/Input.jsx';
import { formatCurrency } from '../../../utils/formatCurrency.js';
import apiClient from '../../../services/apiClient.js';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileMsg, setProfileMsg] = useState('');

  const [addrForm, setAddrForm] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    pinCode: '',
    houseNumber: '',
    street: '',
    city: '',
    state: '',
    country: 'India',
  });
  const [addrMsg, setAddrMsg] = useState('');

  const loadAccountData = useCallback(() => {
    apiClient
      .get('/orders/my-orders')
      .then((res) => setOrders(res.data?.data?.items || []))
      .catch(() => {});

    apiClient
      .get('/addresses')
      .then((res) => setAddresses(res.data?.data?.items || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadAccountData();
  }, [loadAccountData]);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    try {
      await apiClient.patch('/users/me', { name, phone });
      await dispatch(fetchCurrentUser());
      setProfileMsg('Profile saved to MongoDB.');
    } catch (err) {
      setProfileMsg(err?.response?.data?.message || 'Unable to update profile.');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setAddrMsg('');
    try {
      await apiClient.post('/addresses', {
        ...addrForm,
        isDefault: addresses.length === 0,
      });
      setAddrForm({
        fullName: user?.name || '',
        phone: user?.phone || '',
        pinCode: '',
        houseNumber: '',
        street: '',
        city: '',
        state: '',
        country: 'India',
      });
      setAddrMsg('Address saved.');
      loadAccountData();
    } catch (err) {
      setAddrMsg(err?.response?.data?.message || 'Unable to save address.');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await apiClient.delete(`/addresses/${id}`);
      setAddresses((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      setAddrMsg(err?.response?.data?.message || 'Unable to delete address.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-6">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-500">
            CUSTOMER ACCOUNT
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
            My Profile, Addresses &amp; Orders
          </h1>
        </div>
        <Button variant="secondary" size="sm" onClick={() => dispatch(logoutUser())}>
          <LogOut className="h-3.5 w-3.5" />
          <span>Logout</span>
        </Button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-5">
          <div className="border border-neutral-200 bg-white p-6">
            <div className="flex items-center gap-3 border-b border-neutral-200 pb-4">
              <div className="flex h-10 w-10 items-center justify-center bg-black text-white">
                <User className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-black">{user?.name || 'Customer'}</h2>
                <p className="text-xs text-neutral-500">{user?.email}</p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
              <Input
                id="profile-name"
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                id="profile-phone"
                label="Mobile Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              {profileMsg && <p className="text-xs text-neutral-700">{profileMsg}</p>}
              <Button type="submit" size="md">
                Save Profile
              </Button>
            </form>

            {user?.role === 'admin' && (
              <div className="mt-6 border-t border-neutral-200 pt-4">
                <Link
                  to="/admin"
                  className="inline-block bg-black px-4 py-2 text-xs font-medium uppercase tracking-wider text-white"
                >
                  Open Admin Dashboard
                </Link>
              </div>
            )}
          </div>

          <div className="border border-neutral-200 bg-white p-6">
            <div className="flex items-center gap-2 border-b border-neutral-200 pb-3">
              <MapPin className="h-4 w-4 text-black" />
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-black">
                Saved Delivery Addresses ({addresses.length})
              </h2>
            </div>

            {addresses.length > 0 && (
              <div className="mt-4 space-y-2.5 text-xs">
                {addresses.map((addr) => (
                  <div
                    key={addr._id}
                    className="flex items-start justify-between gap-2 border border-neutral-200 p-3"
                  >
                    <div>
                      <p className="font-semibold text-black">{addr.fullName}</p>
                      <p className="text-neutral-600">
                        {addr.houseNumber}, {addr.street}, {addr.city}, {addr.state} — {addr.pinCode}
                      </p>
                      <p className="text-neutral-500">Phone: {addr.phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr._id)}
                      aria-label="Delete address"
                      className="text-neutral-500 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddAddress} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                id="prof-addr-name"
                label="Full Name"
                required
                value={addrForm.fullName}
                onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
              />
              <Input
                id="prof-addr-phone"
                label="Phone"
                required
                value={addrForm.phone}
                onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
              />
              <Input
                id="prof-addr-pin"
                label="PIN Code"
                required
                pattern="\d{6}"
                value={addrForm.pinCode}
                onChange={(e) => setAddrForm({ ...addrForm, pinCode: e.target.value })}
              />
              <Input
                id="prof-addr-house"
                label="House / Flat"
                required
                value={addrForm.houseNumber}
                onChange={(e) => setAddrForm({ ...addrForm, houseNumber: e.target.value })}
              />
              <div className="sm:col-span-2">
                <Input
                  id="prof-addr-street"
                  label="Street / Area"
                  required
                  value={addrForm.street}
                  onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })}
                />
              </div>
              <Input
                id="prof-addr-city"
                label="City"
                required
                value={addrForm.city}
                onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
              />
              <Input
                id="prof-addr-state"
                label="State"
                required
                value={addrForm.state}
                onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
              />
              {addrMsg && <p className="text-xs text-neutral-700 sm:col-span-2">{addrMsg}</p>}
              <div className="sm:col-span-2">
                <Button type="submit" variant="secondary" size="sm">
                  Save New Address
                </Button>
              </div>
            </form>
          </div>
        </div>

        <div className="border border-neutral-200 bg-white p-6 lg:col-span-7">
          <div className="flex items-center gap-2 border-b border-neutral-200 pb-4">
            <Package className="h-4 w-4 text-black" />
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-black">
              Order History &amp; Production Tracking ({orders.length})
            </h2>
          </div>

          {!orders.length ? (
            <p className="mt-6 text-sm text-neutral-500">
              No orders found yet. Orders placed after checkout will appear here.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {orders.map((order) => (
                <div key={order._id} className="border border-neutral-200 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-black">{order.orderNumber}</span>
                    <div className="flex items-center gap-2">
                      <span className="border border-black px-2 py-0.5 text-[10px] uppercase tracking-wider">
                        {order.orderStatus}
                      </span>
                      {order.productionStatus && (
                        <span className="border border-neutral-300 bg-neutral-100 px-2 py-0.5 text-[10px] uppercase tracking-wider text-neutral-700">
                          Print: {order.productionStatus}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="mt-1.5 text-neutral-600">
                    {order.items?.length} item(s) · Total:{' '}
                    <strong className="text-black">{formatCurrency(order.total)}</strong> · Method:{' '}
                    <span className="uppercase">{order.paymentMethod}</span> · Payment:{' '}
                    <span className="uppercase">{order.paymentStatus}</span>
                  </p>
                  {Array.isArray(order.items) && order.items.length > 0 && (
                    <ul className="mt-2 space-y-1 border-t border-neutral-100 pt-2 text-[11px] text-neutral-600">
                      {order.items.map((it, idx) => (
                        <li key={idx}>
                          {it.quantity} x {it.productSnapshot?.name} ({it.size} / {it.color})
                          {it.customizationSnapshot?.originalFilename
                            ? ` · File: ${it.customizationSnapshot.originalFilename}`
                            : ''}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
