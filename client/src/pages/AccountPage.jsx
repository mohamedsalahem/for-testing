import { useNavigate } from 'react-router-dom'
import { useApp, useAppDispatch } from '../context/AppContext'

function AccountPage() {
  const { user } = useApp()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  function handleLogout() {
    dispatch({ type: 'LOGOUT' })
    navigate('/')
  }

  return (
    <>
      <div id="contentTop">
        <h1>My Account</h1>
      </div>
      <div id="content">
        <div className="content_login">
          <div className="contentDLogin">
            <div className="h2overlay">Account Information</div>
            <div className="loginContent">
              {user && (
                <div style={{ padding: '1em 0' }}>
                  <p><strong>Name:</strong> {user.firstName} {user.lastName}</p>
                  <p><strong>Email:</strong> {user.email}</p>
                </div>
              )}
              <div className="loginValid">
                <button onClick={handleLogout} className="btn btn-small btn-vert">
                  <i className="icon-valider"></i> Sign out
                </button>
              </div>
            </div>
            <div className="loginBottom"></div>
          </div>
        </div>
      </div>
    </>
  )
}

export default AccountPage
