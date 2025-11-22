import { useParams } from 'react-router-dom';

export default function BoardDetail() {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="px-4 py-6 sm:px-0">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Board {id}</h1>
      <div className="bg-white shadow rounded-lg p-6">
        <p className="text-gray-600">Board details and kanban view will be displayed here.</p>
      </div>
    </div>
  );
}
