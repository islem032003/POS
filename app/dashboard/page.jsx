import { getServerSession } from 'next-auth';
import { authOptions } from '../api/auth/[...nextauth]/route';
import LogoutButton from '../components/LogoutButton';

export default async function Dashboard() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/auth/login');
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">Tableau de bord</h1>
        <LogoutButton />
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow">
        <p>Bienvenue, <strong>{session.user.name}</strong>!</p>
        <p className="mt-2">Rôle: <span className="text-blue-500">{session.user.role}</span></p>
      </div>
    </div>
  );
}