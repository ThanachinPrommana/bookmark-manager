import { useState } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { Routes, Route } from 'react-router-dom'
import { CollectionList } from './components/CollectionList'
import { BookmarkList } from './components/BookmarkList'
import './App.css'

function App() {
  const { loginWithRedirect, logout, user, isAuthenticated, isLoading } = useAuth0()
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>('all')

  if (isLoading) return <div>Loading...</div>

  return (
    <div>
      <h1>BBL Bookmark Manager</h1>
      <Routes>
        <Route path="/callback" element={<div>Authenticating... Please wait</div>} />
        <Route path="/" element={
          <div>
            {!isAuthenticated ? (
              <div style={{ textAlign: 'center', marginTop: '50px' }}>
                <h2>Welcome to BBL Bookmark Manager</h2>
                <button onClick={() => loginWithRedirect()} style={{ padding: '10px 20px', fontSize: '16px' }}>
                  Log In
                </button>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 20px', backgroundColor: '#f5f5f5' }}>
                  <p>Welcome, {user?.name}</p>
                  <button onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}>
                    Log Out
                  </button>
                </div>
                <CollectionList 
                  selectedCollectionId={selectedCollectionId} 
                  onSelectCollection={setSelectedCollectionId} 
                />
                <BookmarkList selectedCollectionId={selectedCollectionId} />
              </div>
            )}
          </div>
        } />
      </Routes>
    </div>
  )
}

export default App
