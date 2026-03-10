"use server";

import { redirect } from "next/navigation";

type RegisterState = {
  error?: string;
};

export async function registerAction(
  prevState: RegisterState,
  formData: FormData
): Promise<RegisterState> {
  const fullName = String(formData.get("fullName") ?? "");
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!process.env.API_URL) {
    return { error: "Lỗi cấu hình server" };
  }

  if (!fullName || !email || !password || !confirmPassword) {
    return { error: "Tất cả trường là bắt buộc" };
  }

  if (password !== confirmPassword) {
    return { error: "Mật khẩu không khớp" };
  }

  if (password.length < 6) {
    return { error: "Mật khẩu phải có ít nhất 6 ký tự" };
  }

  try {
    const res = await fetch(`${process.env.API_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ fullName, email, password }),
    });

    if (!res.ok) {
      return { error: "Đăng ký thất bại. Vui lòng thử lại." };
    }
  } catch {
    return { error: "Lỗi server" };
  }

  redirect("/login?registered=true");
}
