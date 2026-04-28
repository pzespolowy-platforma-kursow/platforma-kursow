import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import usersService from '../service/users';
import { setNewUser } from '../reducers/userReducer';
import { displayLoginError } from '../reducers/errorMessageReducer';

const ProfilePage = () => {
  const loggedInUser = useSelector(state => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Edit form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        const data = await usersService.getProfile();
        setProfile(data);
        
        // Split name into firstName and lastName for form
        const nameParts = data.name ? data.name.split(' ') : [''];
        setFirstName(nameParts[0] || '');
        setLastName(nameParts.slice(1).join(' ') || '');
        setEmail(data.email || '');
        setAvatar(data.avatar || '');
      } catch (error) {
        console.error('Failed to fetch profile', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (loggedInUser) {
      fetchProfile();
    } else {
      navigate('/login');
    }
  }, [loggedInUser, navigate]);

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleCancelClick = () => {
    setIsEditing(false);
    // Reset form fields
    if (profile) {
      const nameParts = profile.name ? profile.name.split(' ') : [''];
      setFirstName(nameParts[0] || '');
      setLastName(nameParts.slice(1).join(' ') || '');
      setEmail(profile.email || '');
      setAvatar(profile.avatar || '');
      setPassword('');
    }
  };

  const handleSaveClick = async (e) => {
    e.preventDefault();
    try {
      const fullName = `${firstName} ${lastName}`.trim();
      const updatedData = {
        name: fullName,
        email,
        avatar,
      };

      if (password && password.length >= 6) {
        updatedData.password = password;
      } else if (password && password.length > 0) {
        alert('Hasło musi mieć co najmniej 6 znaków');
        return;
      }

      const updatedUser = await usersService.updateProfile(updatedData);
      
      setProfile(updatedUser);
      setIsEditing(false);
      setPassword('');
      
      // Update Redux if email or name changed (for Navbar)
      const cachedAvatar = loggedInUser.user?.avatar || loggedInUser.avatar;
      const cachedName = loggedInUser.user?.name || loggedInUser.name;
      const cachedEmail = loggedInUser.user?.email || loggedInUser.email;

      if (cachedEmail !== updatedUser.email || cachedName !== updatedUser.name || cachedAvatar !== updatedUser.avatar) {
          // If login structure has `user: {...}`, preserve it, otherwise flatten
          const newAuthData = loggedInUser.user 
            ? { ...loggedInUser, user: { ...loggedInUser.user, ...updatedUser } }
            : { ...loggedInUser, ...updatedUser };
            
          // Note: you might need a new JWT token if email changed (depends on backend). 
          // But simply updating the local cache is a good start.
          window.localStorage.setItem('OpenKnowUser', JSON.stringify(newAuthData));
          dispatch(setNewUser(newAuthData));
      }

    } catch (error) {
      console.error('Failed to update profile', error);
      // Ideally pass proper error to redux errorProvider
      alert('Nie udało się zapisać zmian. Sprawdź, czy email jest poprawny.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <p className="text-xl">Ładowanie profilu...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <p className="text-xl text-red-500">Wystąpił błąd podczas ładowania profilu.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex justify-center">
      <div className="max-w-2xl w-full bg-white shadow rounded-lg p-8">
        <div className="flex flex-col items-center mb-8">
          <img
            alt="profile avatar"
            src={profile.avatar || "/src/assets/Profile_avatar_placeholder_large.png"}
            className="h-32 w-32 rounded-full border-4 border-open-know-primary shadow-sm object-cover"
            onError={(e) => { e.target.src = "/src/assets/Profile_avatar_placeholder_large.png"; }}
          />
          <h2 className="mt-4 text-3xl font-bold text-gray-900">
            Twój Profil
          </h2>
        </div>

        {!isEditing ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500">Imię</label>
                <div className="mt-1 text-lg text-gray-900 border-b border-gray-200 pb-2">
                  {firstName || '-'}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Nazwisko</label>
                <div className="mt-1 text-lg text-gray-900 border-b border-gray-200 pb-2">
                  {lastName || '-'}
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-500">Email</label>
                <div className="mt-1 text-lg text-gray-900 border-b border-gray-200 pb-2">
                  {profile.email}
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-center">
              <button
                onClick={handleEditClick}
                className="px-6 py-2 bg-open-know-primary text-white text-base font-medium rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                style={{ backgroundColor: '#20516E' /* fallback if tailwind class missing */ }}
              >
                Edytuj profil
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSaveClick} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Imię</label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Nazwisko</label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Link do zdjęcia profilowego (URL)</label>
                <input
                  type="url"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  placeholder="https://..."
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Nowe hasło (pozostaw puste, jeśli nie chcesz zmieniać)</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 znaków"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                />
              </div>
            </div>

            <div className="mt-8 flex justify-end space-x-4">
              <button
                type="button"
                onClick={handleCancelClick}
                className="px-6 py-2 bg-white text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
              >
                Anuluj
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-open-know-primary text-white text-base font-medium rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                style={{ backgroundColor: '#20516E' }}
              >
                Zapisz zmiany
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
