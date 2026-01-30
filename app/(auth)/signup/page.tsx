'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import api from '../../services/api';

export default function SignupPage() {

    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    

    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const password_confirmation = formData.get('password_confirmation') as string;

    // --- LOGIC API ARCHITECTURE ---
    try {
  // Langsung '/register' aja, karena baseURL-nya udah '/laravel-api'
  const response = await api.post('/register', {
    name,
    email,
    password,
    password_confirmation
  });
  
  alert("Registrasi Berhasil!");
  router.push('/login');

} catch (error: any) {
  // Nah, sekarang di sini Axios bakal nangkep 422
  if (error.response && error.response.status === 422) {
    const messages = Object.values(error.response.data.errors).flat().join('\n');
    alert("Validasi Gagal:\n" + messages);
  } else {
    alert("Kesalahan Server");
  }
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#EAEFEF] px-4">
      <div className="w-[400px] h-[480px] rounded-3xl bg-[#FFFFFF] px-10 py-8 shadow-2xl border-[3px] border-[#D1D5DB] flex flex-col items-center justify-between">
        
        {/* logo/header */}  
        <div className="w-full flex flex-col items-center">
          <div className="text-center mt-0 mb-0">
            <h1 className="text-[48px] font-black tracking-tighter text-[#FF9B51] font-sans leading-none">InoTrack</h1>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-2 space-y-2 w-full flex flex-col items-center">
            
            {/* name */}  
            <div className="w-[320px]">
              <label className="block text-[12px] font-normal text-zinc-500 tracking-widest ml-1 font-sans">Full Name</label>
              <input type="text" name="name" required className="mt-1 flex w-full h-[36px] items-center rounded-[8px] border border-[#D1D5DB] bg-[#FFFFFF] px-4 py-3 text-[14px] text-zinc-900 focus:border-[#FF9B51] focus:outline-none" />
            </div>

            {/* email address */}  
            <div className="w-[320px]">
              <label className="block text-[12px] font-normal text-zinc-500 tracking-widest ml-1 font-sans">Email Address</label>
              <input type="email" name="email" required className="mt-1 flex w-full h-[44px] items-center rounded-[8px] border border-[#D1D5DB] bg-[#FFFFFF] px-4 py-3 text-[14px] text-zinc-900 focus:border-[#FF9B51] focus:outline-none" />
            </div>

            {/* pass */}  
            <div className="w-[320px]">
              <label className="block text-[12px] font-normal text-zinc-500 tracking-widest ml-1 font-sans">Password *min 8 characters</label>
              <input type="password" name="password" required className="mt-1 flex w-full h-[44px] items-center rounded-[8px] border border-[#D1D5DB] bg-[#FFFFFF] px-4 py-3 text-[14px] text-zinc-900 focus:border-[#FF9B51] focus:outline-none" />
            </div>

            {/* confirm pass */}  
            <div className="w-[320px]">
              <label className="block text-[12px] font-normal text-zinc-500 tracking-widest ml-1 font-sans">Confirm Password</label>
              <input type="password" name="password_confirmation" required className="mt-1 flex w-full h-[44px] items-center rounded-[8px] border border-[#D1D5DB] bg-[#FFFFFF] px-4 py-3 text-[14px] text-zinc-900 focus:border-[#FF9B51] focus:outline-none" />
            </div>

            {/* signup button */}  
            <div className="flex justify-center mt-2">
              <button type="submit" className="w-[200px] h-[40px] bg-[#25343F] rounded-[8px] text-[20px] font-bold text-[#FFFFFF] uppercase hover:brightness-125 transition-all shadow-md font-sans">
                SIGN UP
              </button>
            </div>
          </form>
        </div>

        {/* ke login page */}  
        <p className="text-center text-sm text-zinc-500 mt-3 mb-1 font-sans">
          Already have an account?{' '}
          <Link href="/login" className="font-bold text-orange-500 hover:text-orange-400 transition-colors">Sign In</Link>
        </p>
      </div>
    </div>
  );
}