'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '../../services/api';

export default function LoginPage() {

    const router = useRouter(); 

const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
  const response = await api.post('/login', { email, password });

  // CEGATAN UTAMA:
  // Walaupun status 200, kita cek apakah ada TOKEN di dalem response.data?
  if (response.data.token) {
      // KALAU ADA TOKEN: Baru boleh masuk
      alert("Login Successful!");
      localStorage.setItem('token', response.data.token); 
      router.push('/dashboard'); 
  } else {
      // KALAU GAK ADA TOKEN: Berarti isi responsenya pasti "invalid credentials"
      alert("Login Gagal: " + (response.data.message || "Email atau Password salah!"));
      // JANGAN router.push di sini, biar user tetep di halaman login
  }

} catch (error: any) {
  // Ini kalau Laravel beneran ngirim status 401/500
  alert("Login Gagal: Periksa kembali akun Anda.");
}
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#EAEFEF] px-4">
     <div className="w-[400px] h-[480px] rounded-3xl bg-[#FFFFFF] px-10 py-8 shadow-2xl border-[3px] border-[#D1D5DB] flex flex-col items-center justify-between">
        
        <div className="w-full flex flex-col items-center"></div>
        {/* Logo & Header */}
        <div className="text-center mt-4 mb-2">
            <h1 className="text-[48px] font-black tracking-tighter text-[#FF9B51] font-sans leading-none">InoTrack</h1>
        </div>

        {/* Form Login, actionnya nanti kita sambungin ke Laravel */}
        <form onSubmit={handleLogin} className="mt-4 space-y-4 w-full flex flex-col items-center">

          {/* email address */}
          <div className="w-[320px]">
            <label className="block text-[12px] font-normal text-zinc-500 tracking-widest ml-1 font-sans">
            Email Address
            </label>
            <input
            type="email"
            name="email"
            required
            className="mt-1 flex w-[320px] h-[44px] items-center rounded-[8px] border border-[#D1D5DB] bg-[#FFFFFF] px-4 py-3 text-[14px] text-zinc-900 placeholder-zinc-400 focus:border-[#FF9B51] focus:outline-none transition-all"
            />
          </div>

          {/* pass */}  
          <div className="w-[320px]">
            <label className="block text-[12px] font-normal text-zinc-500 tracking-widest ml-1 font-sans">
              Password
            </label>
            <input
              type="password"
              name="password"
              required
              className="mt-1 flex w-[320px] h-[44px] items-center rounded-[8px] border border-[#D1D5DB] bg-[#FFFFFF] px-4 py-3 text-[14px] text-zinc-900 placeholder-zinc-400 focus:border-[#FF9B51] focus:outline-none transition-all"
            />
          </div> 

            {/* forgot pass (pemanis aja) <a> */}  
            <div className="mt-2 text-center">
             <a href="#" className="text-[13px] font-light text-[#6E9EE1] hover:underline transition-all font-sans">Forgot Password?</a>
            </div>

            {/* button loginny*/}  
            <div className="flex justify-center mt-1">
            <button type="submit"
            className="w-[200px] h-[48px] bg-[#25343F] rounded-[8px] text-[20px] font-bold text-[#FFFFFF] uppercase tracking-wider hover:brightness-125 transition-all duration-200 shadow-md font-sans">SIGN IN</button>
            </div>
        </form>

        {/* Link ke Signup */}
        <p className="text-center text-sm text-zinc-500 mb-2">
          Don't have an account?{' '}
          <Link href="/signup" className="font-bold text-orange-500 hover:text-orange-400 transition-colors">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}