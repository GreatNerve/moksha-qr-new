// "use client";

// import {
//   ForgotPasswordInput,
//   ForgotPasswordSchema,
// } from "@/schemas/auth.schema";
// import { zodResolver } from "@hookform/resolvers/zod";
// import Image from "next/image";
// import React from "react";
// import { useForm } from "react-hook-form";

// const ForgotPassword = () => {
//   const {
//     register,
//     handleSubmit,
//     formState: { errors, isSubmitting },
//     setError,
//     reset,
//   } = useForm<ForgotPasswordInput>({
//     resolver: zodResolver(ForgotPasswordSchema),
//     defaultValues: { email: "" },
//     mode: "onBlur",
//   });

//   const [serverError, setServerError] = React.useState<string | null>(null);
//   const [serverMessage, setServerMessage] = React.useState<string | null>(null);

//   const onSubmit = async (values: ForgotPasswordInput) => {
//     setServerError(null);
//     setServerMessage(null);

//     try {
//       const res = await fetch("/api/auth/forgot-password", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ email: values.email }),
//       });

//       const resp = await res.json();

//       if (!res.ok || !resp.success) {
//         if (resp.code === "ZOD_VALIDATION_ERROR") {
//           setError("email", { type: "server", message: "Invalid email" });
//         }

//         setServerMessage(
//           "If the email exists, you'll receive a reset link shortly."
//         );
//         return;
//       }

//       setServerMessage(
//         resp.message ??
//           "If the email exists, you'll receive a reset link shortly."
//       );
//       reset();
//     } catch (error) {
//       setServerError("Network error. Please try again.");
//     }
//   };

//   return (
//     <>
//       <section className="w-full relative min-h-screen flex items-center justify-center py-10 pt-24">
//         <Image
//           src="/login/bg.png"
//           alt="background image"
//           fill
//           className="absolute top-0 left-0 -z-10"
//         />

//         <div
//           className="bg-[#00000073] w-[480px] min-h-[300px] pt-4 pb-8 px-10"
//           style={{
//             border: "1.5px solid",
//             borderImage:
//               "linear-gradient(180deg, #08697B 48.48%, #BE2D77 100%) 1",
//             borderRadius: "20px",
//           }}
//         >
//           <h1 className="text-[#BE2D77] text-[36px] text-center font-microgramma mb-3">
//             Forgot Password
//           </h1>

//           <form onSubmit={handleSubmit(onSubmit)}>
//             <div className="flex flex-col gap-1.5 mt-4">
//               <label htmlFor="email" className="text-white font-microgramma text-sm">
//                 Email
//               </label>
//               <input
//                 type="email"
//                 id="email"
//                 {...register("email")}
//                 placeholder="Enter your email..."
//                 className="bg-white rounded-[9px] h-[45px] px-3 text-base font-poppins"
//               />
//               {errors.email?.message && (
//                 <p className="text-xs text-red-600 font-microgramma">
//                   {errors.email.message}
//                 </p>
//               )}
//             </div>

//             {serverError && (
//               <div className="rounded-md border border-red-200 bg-red-50 p-2 text-sm text-red-700 mt-3 font-microgramma">
//                 {serverError}
//               </div>
//             )}
//             {serverMessage && (
//               <div className="rounded-md border border-green-200 bg-green-50 p-2 text-sm text-green-700 mt-3 font-microgramma">
//                 {serverMessage}
//               </div>
//             )}
//             <button
//               type="submit"
//               disabled={isSubmitting}
//               className="bg-[#BE2D77] text-white font-bold text-[22px] font-poppins uppercase w-full h-[55px] rounded-[9px] mt-5"
//             >
//               {isSubmitting ? "Sending link..." : "Send reset link"}
//             </button>
//           </form>
//         </div>
//       </section>
//     </>
//   );
// };

// export default ForgotPassword;