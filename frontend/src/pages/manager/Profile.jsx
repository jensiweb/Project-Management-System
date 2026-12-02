
import React, { useEffect, useState } from "react";
import API from "../../services/api";

const Profile = () => {
    const [profile, setProfile] = useState({
        name: "",
        email: "",
        role: "",
    });

    const [name, setName] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const handlePasswordChange = (e) => {
        setPasswordData({
            ...passwordData,
            [e.target.name]: e.target.value,
        });
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();

        try {
            setPasswordError("");
            setPasswordMessage("");

            await API.put("/users/change-password", passwordData);

            setPasswordMessage("Password changed successfully!");

            setPasswordData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: "",
            });
        } catch (error) {
            setPasswordError(
                error.response?.data?.message || "Failed to change password"
            );
        }
    };

    const fetchProfile = async () => {
        try {
            setLoading(true);

            const response = await API.get("/users/profile");

            setProfile(response.data.user);
            setName(response.data.user.name);
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to fetch profile"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();

        try {
            setError("");
            setMessage("");

            const response = await API.put("/users/profile", {
                name,
            });

            setProfile(response.data.user);
            setName(response.data.user.name);

            setMessage("Profile updated successfully");
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to update profile"
            );
        }
    };

    if (loading) {
        return <p className="p-6">Loading profile...</p>;
    }

    return (
        <div className="p-6 max-w-3xl">

            <h1 className="text-2xl font-bold text-gray-800 mb-6">
                My Profile
            </h1>

            {error && (
                <p className="text-red-500 mb-4">{error}</p>
            )}

            {message && (
                <p className="text-green-600 mb-4">{message}</p>
            )}

            <div className="bg-white rounded-xl shadow-sm p-6">

                <h2 className="text-lg font-semibold mb-5">
                    Personal Information
                </h2>

                <form onSubmit={handleUpdateProfile} className="space-y-4">

                    <div>
                        <label className="block mb-2 font-medium">
                            Full Name
                        </label>

                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            className="w-full border rounded-lg p-3"
                        />
                    </div>

                    <div>
                        <label className="block mb-2 font-medium">
                            Email Address
                        </label>

                        <input
                            type="email"
                            value={profile.email}
                            disabled
                            className="w-full border rounded-lg p-3 bg-gray-100"
                        />
                    </div>

                    <div>
                        <label className="block mb-2 font-medium">
                            Role
                        </label>

                        <input
                            type="text"
                            value={profile.role}
                            disabled
                            className="w-full border rounded-lg p-3 bg-gray-100 capitalize"
                        />


                        <div className="bg-white rounded-xl shadow-sm p-6 mt-6">
                            <h2 className="text-lg font-semibold mb-5">
                                Change Password
                            </h2>

                            {passwordError && (
                                <p className="text-red-500 mb-4">{passwordError}</p>
                            )}

                            {passwordMessage && (
                                <p className="text-green-600 mb-4">{passwordMessage}</p>
                            )}

                            <form onSubmit={handleChangePassword} className="space-y-4">

                                <div>
                                    <label className="block mb-2 font-medium">
                                        Current Password
                                    </label>
                                    <input
                                        type="password"
                                        name="currentPassword"
                                        value={passwordData.currentPassword}
                                        onChange={handlePasswordChange}
                                        required
                                        className="w-full border rounded-lg p-3"
                                    />
                                </div>

                                <div>
                                    <label className="block mb-2 font-medium">
                                        New Password
                                    </label>
                                    <input
                                        type="password"
                                        name="newPassword"
                                        value={passwordData.newPassword}
                                        onChange={handlePasswordChange}
                                        minLength={8}
                                        required
                                        className="w-full border rounded-lg p-3"
                                    />
                                </div>

                                <div>
                                    <label className="block mb-2 font-medium">
                                        Confirm New Password
                                    </label>
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        value={passwordData.confirmPassword}
                                        onChange={handlePasswordChange}
                                        minLength={8}
                                        required
                                        className="w-full border rounded-lg p-3"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
                                >
                                    Change Password
                                </button>

                            </form>
                        </div>

                    </div>


                    <button
                        type="submit"
                        className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
                    >
                        Update Profile
                    </button>

                </form>
            </div>
        </div>
    );
};

export default Profile;
