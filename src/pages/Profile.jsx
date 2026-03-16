import { useSelector } from 'react-redux';
import { useRef, useState, useEffect } from 'react';
import {
  getDownloadURL,
  getStorage,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { app } from '../firebase';
import { useDispatch } from 'react-redux';
import api from '../lib/axios';

import {
  updateUserStart,
  updateUserSuccess,
  updateUserFailure,
  deleteUserStart,
  deleteUserSuccess,
  deleteUserFailure,
  signOut,
} from '../redux/user/userSlice';

export default function Profile() {
  const dispatch = useDispatch();
  const fileRef = useRef(null);
  const [image, setImage] = useState(undefined);
  const [imagePercent, setImagePercent] = useState(0);
  const [imageError, setImageError] = useState(false);
  const [formData, setFormData] = useState({});
  const [updateSuccess, setUpdateSuccess] = useState(false);

  const { currentUser, loading, error } = useSelector((state) => state.user);

  useEffect(() => {
    if (image) {
      handleFileUpload(image);
    }
  }, [image]);

  const handleFileUpload = async (image) => {
    const storage = getStorage(app);
    const fileName = new Date().getTime() + image.name;
    const storageRef = ref(storage, fileName);
    const uploadTask = uploadBytesResumable(storageRef, image);
    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress =
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setImagePercent(Math.round(progress));
      },
      (error) => {
        setImageError(true);
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) =>
          setFormData({ ...formData, profilePicture: downloadURL })
        );
      }
    );
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      dispatch(updateUserStart());
      const res = await fetch(`/api/user/update/${currentUser._id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success === false) {
        dispatch(updateUserFailure(data));
        return;
      }
      dispatch(updateUserSuccess(data));
      setUpdateSuccess(true);
    } catch (error) {
      dispatch(updateUserFailure(error));
    }
  };

  const handleDeleteAccount = async () => {
    try {
      dispatch(deleteUserStart());
      const res = await fetch(`/api/user/delete/${currentUser._id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success === false) {
        dispatch(deleteUserFailure(data));
        return;
      }
      dispatch(deleteUserSuccess(data));
    } catch (error) {
      dispatch(deleteUserFailure(error));
    }
  };

  const handleSignOut = async () => {
    try {
      await api.get('/auth/signout');
      dispatch(signOut());
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  return (
    <div className='min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 relative overflow-hidden font-["Inter",sans-serif]'>
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#005429] opacity-5 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#005429] opacity-5 blur-[120px] rounded-full"></div>

      <div className='w-full max-w-xl bg-white/70 backdrop-blur-2xl rounded-[32px] border border-white p-10 shadow-[0_20px_50px_rgba(0,0,0,0.05)] relative z-10'>
        <div className="text-center mb-10">
          <h1 className='text-3xl font-bold text-[#1e293b] mb-2 tracking-tight font-["Outfit",sans-serif]'>Profile Settings</h1>
          <p className="text-slate-500 text-sm">Manage your personal information and security 🔒</p>
        </div>

        <form onSubmit={handleSubmit} className='flex flex-col gap-6'>
          <input
            type='file'
            ref={fileRef}
            hidden
            accept='image/*'
            onChange={(e) => setImage(e.target.files[0])}
          />

          {/* Avatar Section */}
          <div className="relative self-center group group-hover:cursor-pointer mb-2" onClick={() => fileRef.current.click()}>
            <div className="relative w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-[#005429] to-[#007036] shadow-xl overflow-hidden transition-all group-hover:scale-[1.02]">
              <div className="w-full h-full rounded-full overflow-hidden bg-white">
                <img
                  src={formData.profilePicture || currentUser.profilePicture}
                  alt='profile'
                  className='w-full h-full object-cover transition-all group-hover:opacity-80 group-hover:scale-110'
                />
              </div>
              {/* Overlay on hover */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-white/30 backdrop-blur-[1px]">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-[#005429]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
            </div>

            {/* Upload Progress Indicator */}
            {imagePercent > 0 && imagePercent < 100 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-32 h-32 rounded-full border-4 border-slate-100 border-t-[#005429] animate-spin"></div>
              </div>
            )}
          </div>

          {/* Status Message */}
          <div className='text-center h-4'>
            {imageError ? (
              <span className='text-red-500 text-xs font-medium'>
                Error uploading image (Max 2 MB)
              </span>
            ) : imagePercent > 0 && imagePercent < 100 ? (
              <span className='text-slate-500 text-xs font-medium'>{`Uploading: ${imagePercent}%`}</span>
            ) : imagePercent === 100 ? (
              <span className='text-green-600 text-xs font-medium font-bold'>Image updated!</span>
            ) : (
              ''
            )}
          </div>

          <div className="space-y-4 pt-2">
            <div className="group relative">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1 group-focus-within:text-[#005429]">Username</label>
              <input
                defaultValue={currentUser.username}
                type='text'
                id='username'
                placeholder='Username'
                className='w-full bg-white/50 border border-slate-200 text-[#1e293b] px-5 py-4 rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#005429]/10 focus:border-[#005429] transition-all placeholder:text-slate-400 shadow-sm'
                onChange={handleChange}
              />
            </div>

            <div className="group relative">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1 group-focus-within:text-[#005429]">Email</label>
              <input
                defaultValue={currentUser.email}
                type='email'
                id='email'
                placeholder='Email'
                className='w-full bg-white/50 border border-slate-200 text-[#1e293b] px-5 py-4 rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#005429]/10 focus:border-[#005429] transition-all placeholder:text-slate-400 shadow-sm'
                onChange={handleChange}
              />
            </div>

            <div className="group relative">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1 group-focus-within:text-[#005429]">New Password</label>
              <input
                type='password'
                id='password'
                placeholder='Leave blank to keep current'
                className='w-full bg-white/50 border border-slate-200 text-[#1e293b] px-5 py-4 rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#005429]/10 focus:border-[#005429] transition-all placeholder:text-slate-400 shadow-sm'
                onChange={handleChange}
              />
            </div>
          </div>

          <button
            className='w-full bg-[#005429] text-white py-4 rounded-2xl font-bold hover:bg-[#007036] hover:shadow-[0_10px_25px_-5px_rgba(0,84,41,0.3)] active:scale-[0.98] transition-all disabled:opacity-50 text-sm uppercase tracking-wider mt-4 shadow-lg'
            disabled={loading}
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Updating Profile...</span>
              </div>
            ) : 'Update Information'}
          </button>
        </form>

        <div className='flex justify-between items-center mt-10 pt-8 border-t border-slate-100'>
          <button
            onClick={handleSignOut}
            className='text-slate-400 hover:text-[#005429] flex items-center gap-2 text-sm font-semibold transition-colors'
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign out
          </button>
          <button
            onClick={handleDeleteAccount}
            className='text-red-300 hover:text-red-500 flex items-center gap-2 text-sm font-semibold transition-colors'
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Delete Account
          </button>
        </div>

        {/* Success/Error Alerts */}
        <div className="mt-6">
          {error && (
            <div className='p-4 bg-red-50 border border-red-100 text-red-500 rounded-2xl text-xs text-center animate-shake'>
              {typeof error === "object" ? error.message || "Something went wrong!" : error}
            </div>
          )}
          {updateSuccess && (
            <div className='p-4 bg-green-50 border border-green-100 text-green-600 rounded-2xl text-xs text-center font-bold'>
              Profile updated successfully!
            </div>
          )}
        </div>

        <div className="mt-8 text-center">
          <p className="text-slate-300 text-[10px] uppercase tracking-widest font-bold">Baraja Coffee System</p>
        </div>
      </div>
    </div>
  );
}