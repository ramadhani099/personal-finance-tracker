export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  return (
    <div>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-2">Halo, {user.name}!</p>
    </div>
  )
}