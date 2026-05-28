// src/services/auth.js

class AuthService {
  constructor() {
    this.currentUser = JSON.parse(localStorage.getItem('mahfouz_user')) || null;
    this.currentRole = localStorage.getItem('mahfouz_role') || 'student';
  }

  getCurrentUser() {
    return this.currentUser;
  }

  getCurrentRole() {
    return this.currentRole;
  }

  setRole(role) {
    this.currentRole = role;
    localStorage.setItem('mahfouz_role', role);
  }

  async handleGoogleSignIn(selectedRole = 'student') {
    this.setRole(selectedRole);

    const auth = window.auth;
    const firebaseActive = window.firebaseActive;

    if (firebaseActive && auth) {
      try {
        const provider = new window.firebase.auth.GoogleAuthProvider();
        const result = await auth.signInWithPopup(provider);
        const user = result.user;
        
        this.currentUser = {
          uid: user.uid,
          displayName: user.displayName,
          email: user.email,
          photoURL: user.photoURL,
          role: selectedRole
        };
        
        localStorage.setItem('mahfouz_user', JSON.stringify(this.currentUser));
        console.log("🟢 Live Google Account authenticated:", this.currentUser);

        // Dynamically save user profile into separate corporate collections in Firestore
        const db = window.db;
        if (db) {
          const colName = selectedRole === 'student' ? 'students' : (selectedRole === 'teacher' ? 'teachers' : 'admins');
          await db.collection(colName).doc(user.uid || user.email.replace(/[^a-zA-Z0-9]/g, '_')).set({
            id: user.uid,
            name: user.displayName || 'Google User',
            email: user.email,
            role: selectedRole,
            photoURL: user.photoURL || '',
            lastLogin: window.firebase.firestore.FieldValue.serverTimestamp() || Date.now()
          }, { merge: true });
          console.log(`🔥 Synchronized Google Profile to Firestore [${colName}] collection!`);
        }

        return this.currentUser;
      } catch (error) {
        console.error("🔴 Live Google login failed:", error);
        throw error;
      }
    } else {
      // Sandbox fallback mode - prompt custom Google Simulator popup!
      return new Promise((resolve) => {
        this.showGoogleSandboxPopup(selectedRole, (mockUser) => {
          this.currentUser = mockUser;
          localStorage.setItem('mahfouz_user', JSON.stringify(this.currentUser));
          console.log("... Sandbox Mock Google authenticated:", this.currentUser);
          resolve(this.currentUser);
        });
      });
    }
  }

  async handleEmailSignIn(email, password, role) {
    this.setRole(role);
    const auth = window.auth;
    const firebaseActive = window.firebaseActive;

    if (firebaseActive && auth) {
      try {
        console.log(`🔥 Attempting secure live Firebase Auth connection for ${email}...`);
        
        let userCredential;
        try {
          userCredential = await auth.signInWithEmailAndPassword(email, password || 'Mahfouz123!');
        } catch (signInErr) {
          if (
            signInErr.code === 'auth/user-not-found' || 
            signInErr.code === 'auth/invalid-credential' || 
            signInErr.code === 'auth/wrong-password' ||
            signInErr.code === 'auth/invalid-login-credentials'
          ) {
            console.log(`🌱 Account not found or credentials mismatch. Automatically creating/updating live Firebase account for ${email}...`);
            try {
              userCredential = await auth.createUserWithEmailAndPassword(email, password || 'Mahfouz123!');
            } catch (createErr) {
              if (createErr.code === 'auth/email-already-in-use') {
                // If it is already in use but credentials failed, maybe wrong password was passed. Try default pass.
                userCredential = await auth.signInWithEmailAndPassword(email, 'Mahfouz123!');
              } else {
                throw createErr;
              }
            }
          } else {
            throw signInErr;
          }
        }

        const user = userCredential.user;
        
        // Map display names for the default demo credentials
        let displayName = user.displayName;
        if (!displayName) {
          if (role === 'student') displayName = 'Yasmine Al-Rashid';
          else if (role === 'teacher') displayName = 'Sheikh Ahmad Siddiqui';
          else displayName = 'Academy Admin';
        }

        this.currentUser = {
          uid: user.uid,
          displayName: displayName,
          email: user.email,
          photoURL: user.photoURL || null,
          role: role
        };

        localStorage.setItem('mahfouz_user', JSON.stringify(this.currentUser));
        console.log("🟢 Live Firebase Account authenticated:", this.currentUser);

        // Ensure user profile and collections exist in Firestore
        const dbService = window.dbService;
        if (dbService && typeof dbService.ensureUserProfileExists === 'function') {
          await dbService.ensureUserProfileExists(user.uid, role, user.email, displayName);
        }

        return this.currentUser;
      } catch (error) {
        console.error("🔴 Live email sign-in failed:", error);
        throw error;
      }
    } else {
      // Sandbox fallback mode
      this.currentUser = {
        uid: role === 'student' ? 'sim-yasmine-uid' : (role === 'teacher' ? 'sim-ahmad-uid' : 'sim-admin-uid'),
        displayName: role === 'student' ? 'Yasmine Al-Rashid' : (role === 'teacher' ? 'Sheikh Ahmad Siddiqui' : 'Academy Admin'),
        email: email,
        photoURL: null,
        role: role
      };
      localStorage.setItem('mahfouz_user', JSON.stringify(this.currentUser));
      console.log("⚪ Sandbox LocalStorage authenticated:", this.currentUser);
      return this.currentUser;
    }
  }

  showGoogleSandboxPopup(role, callback) {
    // Check if double prompt exists
    const oldPrompt = document.getElementById('google-sandbox-auth-modal');
    if (oldPrompt) oldPrompt.remove();

    const overlay = document.createElement('div');
    overlay.id = 'google-sandbox-auth-modal';
    overlay.style = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(18,16,14,0.75);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;z-index:100000;font-family:"DM Sans",sans-serif;direction:ltr;';

    const card = document.createElement('div');
    card.style = 'background:#1c1917;border:1.5px solid rgba(6,95,70,0.2);border-radius:16px;padding:24px;width:90%;max-width:400px;box-shadow:0 20px 25px -5px rgba(0,0,0,0.5);color:#f5f5f4;text-align:center;animation: modalFadeIn 0.3s ease;';

    const isAr = localStorage.getItem('mahfouz_lang') === 'ar';
    const titleText = isAr ? "محاكي حساب Google" : "Google Account Simulator";
    const subText = isAr ? "دخل اسمك لإنشاء حساب تجريبي يحاكي بيانات Google الحقيقية!" : "Enter details to simulate a Google Identity Provider login!";
    const labelName = isAr ? "الاسم الكامل" : "Google Display Name";
    const labelEmail = isAr ? "البريد الإلكتروني" : "Google Email Address";
    const btnText = isAr ? "تأكيد الدخول التجريبي" : "Connect Simulated Profile";
    const placeholderName = isAr ? "مثال: ياسمين الرشيد" : "e.g. Yasmine Al-Rashid";
    const placeholderEmail = isAr ? "yasmine@gmail.com" : "yasmine@gmail.com";

    card.innerHTML = `
      <div style="width:50px;height:50px;background:#262626;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 16px;">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" fill="#FBBC05"/>
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 12-4.53z" fill="#EA4335"/>
        </svg>
      </div>
      <h3 style="margin:0 0 8px;font-size:18px;font-weight:700;color:#fcd34d;">${titleText}</h3>
      <p style="margin:0 0 20px;font-size:12.5px;color:#a8a29e;line-height:1.5;">${subText}</p>
      
      <div style="text-align:left;margin-bottom:14px;">
        <label style="font-size:11px;font-weight:700;color:#d6d3d1;text-transform:uppercase;margin-bottom:6px;display:block;">${labelName}</label>
        <input type="text" id="mockGoogleName" value="${role === 'student' ? 'Yasmine Al-Rashid' : (role === 'teacher' ? 'Sheikh Ahmad Siddiqui' : 'Academy Admin')}" placeholder="${placeholderName}" style="width:100%;padding:10px 12px;background:#262626;border:1.5px solid #404040;border-radius:8px;color:#fff;font-size:14px;box-sizing:border-box;" required />
      </div>

      <div style="text-align:left;margin-bottom:20px;">
        <label style="font-size:11px;font-weight:700;color:#d6d3d1;text-transform:uppercase;margin-bottom:6px;display:block;">${labelEmail}</label>
        <input type="email" id="mockGoogleEmail" value="${role === 'student' ? 'yasmine@gmail.com' : (role === 'teacher' ? 'ahmad@gmail.com' : 'admin@gmail.com')}" placeholder="${placeholderEmail}" style="width:100%;padding:10px 12px;background:#262626;border:1.5px solid #404040;border-radius:8px;color:#fff;font-size:14px;box-sizing:border-box;" required />
      </div>

      <button id="mockGoogleSubmitBtn" style="width:100%;padding:12px;background:var(--emerald);color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;transition:all 0.2s ease;font-size:14px;">
        ${btnText}
      </button>
    `;

    overlay.appendChild(card);
    document.body.appendChild(overlay);

    const keyframes = `@keyframes modalFadeIn { from { transform: scale(0.9); opacity:0; } to { transform: scale(1); opacity:1; } }`;
    const styleEl = document.createElement('style');
    styleEl.innerHTML = keyframes;
    document.head.appendChild(styleEl);

    document.getElementById('mockGoogleSubmitBtn').onclick = () => {
      const name = document.getElementById('mockGoogleName').value.trim() || 'Google User';
      const email = document.getElementById('mockGoogleEmail').value.trim() || 'user@gmail.com';
      
      // Dynamic color/initial for avatar based on name
      const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

      const userObject = {
        uid: 'mock-google-uid-' + Math.random().toString(36).substr(2, 9),
        displayName: name,
        email: email,
        photoURL: null, // trigger dynamic initial avatar rendering
        initials: initials,
        role: role
      };

      overlay.remove();
      callback(userObject);
    };
  }

  async logout() {
    const auth = window.auth;
    const firebaseActive = window.firebaseActive;

    if (firebaseActive && auth) {
      try {
        await auth.signOut();
      } catch (err) {
        console.error("Firebase live logout error:", err);
      }
    }
    
    this.currentUser = null;
    localStorage.removeItem('mahfouz_user');
    localStorage.removeItem('mahfouz_role');
    console.log("🧹 Session logged out successfully.");
  }
}

window.AuthService = AuthService;
window.authService = new AuthService();
