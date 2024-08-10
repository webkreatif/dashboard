import "dotenv/config";

const dev = process.env.NODE_ENV !== "production";

export const firebaseConfig = {
  apiKey: dev
    ? "AIzaSyD53csm8nZ9iM57nJWo7SgkiqQ-hrTprfs"
    : "AIzaSyClkiIZKLJ-K6jivn4TkyfKMxpSVpcm4l8",
  authDomain: dev
    ? "webkreatif-id.firebaseapp.com"
    : "webkreatif-id-prod.firebaseapp.com",
  projectId: dev ? "webkreatif-id" : "webkreatif-id-prod",
  storageBucket: dev
    ? "webkreatif-id.appspot.com"
    : "webkreatif-id-prod.appspot.com",
  messagingSenderId: dev ? "845655497617" : "885891747919",
  appId: dev
    ? "1:845655497617:web:efbafea51373c2f15c1830"
    : "1:885891747919:web:66bd66bc0ba5ed78845a3a",
  measurementId: dev ? "G-XF4Z421DD8" : "G-WXC9HTFJMM",
};
