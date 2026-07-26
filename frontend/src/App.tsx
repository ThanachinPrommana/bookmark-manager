import { useAuth0 } from '@auth0/auth0-react'
import { Routes, Route, Navigate, Link } from 'react-router-dom'
import { CollectionList } from './components/CollectionList'
import { BookmarkList } from './components/BookmarkList'
import './App.css'

function App() {
  const { loginWithRedirect, logout, user, isAuthenticated, isLoading } = useAuth0()

  if (isLoading) return <div>Loading...</div>

  if (!isAuthenticated) {
    return (
      <div>
        <h1>BBL Bookmark Manager</h1>
        <Routes>
          <Route path="/callback" element={<div>Authenticating... Please wait</div>} />
          <Route path="*" element={
            <div style={{ textAlign: 'center', marginTop: '50px' }}>
              <h2>Welcome to BBL Bookmark Manager</h2>
              <button onClick={() => loginWithRedirect()} style={{ padding: '10px 20px', fontSize: '16px' }}>
                Log In
              </button>
            </div>
          } />
        </Routes>
      </div>
    );
  }

  return (
    <div>
      <h1>BBL Bookmark Manager</h1>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 20px', backgroundColor: '#f5f5f5' }}>
        <p>Welcome, {user?.name}</p>
        <div>
          <Link to="/collections" style={{ marginRight: '15px' }}>Collections</Link>
          <Link to="/bookmarks" style={{ marginRight: '15px' }}>Bookmarks</Link>
          <button onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}>
            Log Out
          </button>
        </div>
      </div>
      <Routes>
        <Route path="/" element={<Navigate to="/collections" replace />} />
        <Route path="/callback" element={<Navigate to="/collections" replace />} />
        <Route path="/collections" element={<CollectionList />} />
        <Route path="/bookmarks" element={<BookmarkList />} />
      </Routes>
    </div>
  )
}

export default App
