import Loader from '../ui/Loader.jsx';

export default function PageLoader({ label = 'Loading Carpe Diem...' }) {
  return (
    <div className="flex min-h-[50vh] w-full items-center justify-center bg-white">
      <Loader label={label} />
    </div>
  );
}
