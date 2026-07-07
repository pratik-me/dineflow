"use client";

import Theme from "@/components/sidebar/Theme";
import Image from "next/image";
import { useTheme } from "@/providers/theme-provider";
import Link from "next/link";
import { HeaderBar } from "@/utils/consts";

const Header = () => {
  const context = useTheme();
  const theme =
    context.theme === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : context.theme;
  const logoUrl = theme === "dark" ? "dineflow-logo.svg" : "dineflow-dark.svg";
  //   const { data } = authClient.useSession();
  //   const isAdminOrManager =
  //     data?.user.role === "ADMIN" || data?.user.role === "MANAGER";
  //   const isStaff = data?.user.role === "STAFF" || data?.user.role === "KITCHEN";
  return (
    <div className="relative z-50 w-full lg:max-w-[80%] mx-auto px-8 lg:px-12 py-8 flex items-center justify-between">
      <div className="flex items-center gap-2 group cursor-pointer">
        <Image src={logoUrl} alt="logo.svg" height={200} width={200} />
      </div>
      <div className="hidden lg:flex items-center gap-10">
        {HeaderBar.map((item) => (
          <Link
            href={item.href}
            className="text-sm font-bold text-[#241006]/70 dark:text-white/70 hover:text-[#241006] hover:text-[18px] dark:hover:text-white transition-all"
          >
            {item.title}
          </Link>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <Theme />
        {/* {!data?.session && (
          <Link
            to="/signin"
            className="bg-[#241006] dark:bg-white text-white dark:text-primary px-4 py-2 rounded-full text-sm font-bold uppercase tracking-widest hover:scale-105 transition-all shadow-lg"
          >
            Sign In
          </Link>
        )}
        {data?.session && (
          <>
            {data?.user.role !== "CUSTOMER" && (
              <Link
                to="/dashboard"
                className="bg-[#241006] dark:bg-white text-white dark:text-primary px-4 py-2 rounded-full text-sm font-bold uppercase tracking-widest hover:scale-105 transition-all shadow-lg"
              >
                {isStaff && "POS"}
                {isAdminOrManager && "Admin"}
              </Link>
            )}
            {data.user.image === "" && (
              <Link
                to={`/profile/${data.user.id}`}
                className="text-sm font-medium text-[#241006] dark:text-white"
              >
                Welcome, {data.user.name}
              </Link>
            )}
            <CartSheet />
            {data.user.image !== "" && (
              <Link to={`/profile/${data.user.id}`}>
                <img
                  src={data.user.image || ""}
                  alt="Profile"
                  className="size-8 rounded-full border-2 border-[#241006] dark:border-white"
                />
              </Link>
            )}
          </>
        )} */}
      </div>
    </div>
  );
};

export default Header;
