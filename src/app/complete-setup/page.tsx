// // app/complete-setup/page.tsx
// import { Suspense } from 'react';
// import SignupForm from '@/components/auth/SignupForm';

// export default function CompleteSetupPage() {
//   return (
//     <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
//       <div className="sm:mx-auto sm:w-full sm:max-w-md">
//         <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
//           Complete Your Setup
//         </h2>
//       </div>

//       <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
//         <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
//           <Suspense fallback={
//             <div className="text-center py-8">
//               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
//               <p className="mt-4 text-gray-600">Loading...</p>
//             </div>
//           }>
//             <SignupForm />
//           </Suspense>
//         </div>
//       </div>
//     </div>
//   );
// }