import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PreviewModal from "./PreviewModal";
import { userAPI } from "../utils/api";

const ROWS_PER_PAGE = 5;

const UserGrid = () => {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [page, setPage] = useState(1);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  /* =========================
     FETCH USERS FROM BACKEND
  ========================= */
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await userAPI.getAllUsers();
      setUsers(res.data.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const totalPages = Math.ceil(users.length / ROWS_PER_PAGE);
  const paginatedUsers = users.slice(
    (page - 1) * ROWS_PER_PAGE,
    page * ROWS_PER_PAGE
  );

  const requireActive = (id) => {
    if (activeId !== id) {
      alert("Please select checkbox to activate actions");
      return false;
    }
    return true;
  };

  /* =========================
     DELETE USER
  ========================= */
  const handleDelete = async (id) => {
    if (!requireActive(id)) return;

    if (!window.confirm("Are you sure you want to delete this record?")) return;

    try {
      await userAPI.deleteUser(id);
      fetchUsers();
      setActiveId(null);
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  return (
    <div className="p-6 animate-fade-in">
      <h2 className="text-xl font-semibold mb-4">User Grid</h2>

      {loading && <p className="mb-2">Loading...</p>}

      <div className="border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-primary-100">
            <tr>
              <th></th>
              <th></th>
              <th>Name</th>
              <th>Image</th>
              <th>Document</th>
              <th>View</th>
              <th>Edit</th>
              <th>Delete</th>
            </tr>
          </thead>

          <tbody>
            {paginatedUsers.map((u) => (
              <tr key={u._id} className="border-t hover:bg-gray-50">
                {/* Checkbox */}
                <td className="text-center">
                  <input
                    type="checkbox"
                    checked={activeId === u._id}
                    onChange={() =>
                      setActiveId(activeId === u._id ? null : u._id)
                    }
                  />
                </td>

                {/* Arrow */}
                <td className="text-center">▶</td>

                {/* Name */}
                <td>{u.fullName}</td>

                {/* Image */}
                <td>
                  {u.profileImage && (
                    <img
                      src={u.profileImage}
                      className="w-8 h-8 object-cover cursor-pointer"
                      onClick={() =>
                        setPreview({ type: "image", src: u.profileImage })
                      }
                    />
                  )}
                </td>

                {/* Document */}
                <td>
                  {u.document && (
                    <button
                      className="text-blue-600 underline"
                      onClick={() =>
                        setPreview({ type: "pdf", src: u.document })
                      }
                    >
                      View
                    </button>
                  )}
                </td>

                {/* View */}
                <td>
                  <button
                    className="text-green-600"
                    onClick={() =>
                      requireActive(u._id) &&
                      navigate(`/user/view/${u._id}`)
                    }
                  >
                    View
                  </button>
                </td>

                {/* Edit */}
                <td>
                  <button
                    className="text-yellow-600"
                    onClick={() =>
                      requireActive(u._id) &&
                      navigate(`/user/edit/${u._id}`)
                    }
                  >
                    Edit
                  </button>
                </td>

                {/* Delete */}
                <td>
                  <button
                    className="text-red-600"
                    onClick={() => handleDelete(u._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {!loading && paginatedUsers.length === 0 && (
              <tr>
                <td colSpan="8" className="text-center py-6">
                  No records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between mt-4">
        <button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          className="px-3 py-1 border rounded disabled:opacity-50"
        >
          Prev
        </button>

        <span>
          Page {page} / {totalPages || 1}
        </span>

        <button
          disabled={page === totalPages}
          onClick={() => setPage(page + 1)}
          className="px-3 py-1 border rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>

      {preview && (
        <PreviewModal preview={preview} onClose={() => setPreview(null)} />
      )}
    </div>
  );
};

export default UserGrid;
