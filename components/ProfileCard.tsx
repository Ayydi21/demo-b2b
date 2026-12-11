export default function ProfileCard({
  user,
}: {
  user?: { companyLogo?: string };
}) {
  return (
    <div className="bg-white rounded-xl shadow p-6">

      <div className="w-24 h-24 rounded-full bg-blue-600 text-white flex items-center justify-center text-3xl font-bold">
        <img
              src={user?.companyLogo ?? ""}
              alt="Company Logo"
              className="w-24 h-24 rounded-full object-cover border"
            />
      </div>
      <h2 className="text-xl font-bold mt-4">
        Demo User
      </h2>

      <p className="text-gray-500">
        user@email.com
      </p>

    </div>
  );
}
