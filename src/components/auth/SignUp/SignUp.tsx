"use client";

// import * as Yup from "yup"; 
// import { Formik, Form } from "formik";
import Link from "next/link";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
// import { Icon } from "@iconify/react/dist/iconify.js";
// import Logo from "@/components/ui/Logo";
// import FormInput from "@/components/ui/FormElements/FormInput";
// import ErrorFields from "@/components/ui/FormElements/ErrorFields";
// import { Button } from "@/components/ui/Button/Button";
// import { SignUpSchema } from "@/validations/auth";
// import Loader from "@/components/ui/Loader";
// import { showToast } from "@/app/utils";
import Cookies from "js-cookie";
// import { useMutation } from "@tanstack/react-query";
// import { signupMerchant } from "@/actions/auth/signupMerchant";
// import CustomButton from "@/components/ui/CustomButton";
// import { formatPhoneNumber } from "@/utils";

interface FormValues {
  firstName: string;
  lastName: string;
  businessName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
}

const SignUp = () => {
  const [inputType, setInputType] = useState("password");
  const [iconType, setIconType] = useState("fa-regular:eye");
  const [inputTypeTwo, setInputTypeTwo] = useState("password");
  const [iconTypeTwo, setIconTypeTwo] = useState("fa-regular:eye");
  const [detailsSubmitted, setDetailsSubmitted] = useState(false);
  const router = useRouter();

  const { mutate: signupMerchantMutation, isPending } = useMutation({
    mutationFn: signupMerchant,

    onSuccess: (data, variables) => {
      showToast("success", data.message);
      const email = variables.businessEmail;
      Cookies.set("verificationEmail", email);

      router.push("/verify-email");
    },

    onError: (error) => {
      showToast("error", error.message);
    },
  });

  const handleSubmit = (values: FormValues, resetForm: () => void) => {
    signupMerchantMutation(
      {
        firstName: values.firstName,
        lastName: values.lastName,
        businessName: values.businessName,
        businessEmail: values.email,
        phoneNumber: formatPhoneNumber({ phoneNumber: values.phoneNumber }),
        password: values.password,
      },
      {
        onSuccess: () => {
          resetForm();
        },
      }
    );
  };

  const showPassword = () => {
    setInputType(inputType === "text" ? "password" : "text");
    setIconType(
      iconType === "fa-solid:eye-slash"
        ? "fa-regular:eye"
        : "fa-solid:eye-slash"
    );
  };

  const confirmPassword = () => {
    setInputTypeTwo(inputTypeTwo === "text" ? "password" : "text");
    setIconTypeTwo(
      iconTypeTwo === "fa-solid:eye-slash"
        ? "fa-regular:eye"
        : "fa-solid:eye-slash"
    );
  };

  const handleProceed = () => {
    setDetailsSubmitted(true);
  };

  const previousStep = () => {
    setDetailsSubmitted(false);
  };

  return (
    <div className="bg-white dark:bg-black h-screen flex flex-col items-center justify-center w-full">
      <main className="">
        <aside className="w-full h-screen flex flex-col items-center justify-center w-full">
          <div className="self-start">
            <Logo />

            <div className="flex flex-col gap-1">
              <h2 className="font-semibold text-2xl">Create an account</h2>
              {!detailsSubmitted ? (
                <p className="font-medium text-sm">
                  {`Already have an account? `}
                  <Link
                    className="text-primary-700 hover:underline cursor-pointer"
                    href={"/login"}
                  >
                    Login
                  </Link>
                </p>
              ) : (
                <p className="font-medium text-sm">Choose your password</p>
              )}
            </div>

            {detailsSubmitted && (
              <div
                onClick={previousStep}
                className="flex items-center gap-1 cursor-pointer justify-start w-full mt-2"
              >
                <Icon icon="ion:arrow-back" />
                <p className="text-xs">Go Back</p>
              </div>
            )}
          </div>

          <Formik
            initialValues={{
              firstName: "",
              lastName: "",
              businessName: "",
              email: "",
              phoneNumber: "",
              password: "",
              confirmPassword: "",
            }}
            onSubmit={(values, { resetForm }) =>
              handleSubmit(values, resetForm)
            }
            validationSchema={SignUpSchema}
            validateOnChange
            validateOnBlur
          >
            {({
              touched,
              errors,
              values,
              isValid,
              dirty,
              handleChange,
              handleBlur,
            }) => (
              <Form className="w-full flex flex-col my-4 gap-3">
                {!detailsSubmitted ? (
                  <>
                    <FormInput
                      // labelText="First Name" 
                      inputPlaceholder="First Name"
                      prefixIcon="wpf:name"
                      inputType="text"
                      name="firstName"
                      inputLabelStyle={
                        touched.firstName && errors.firstName
                          ? "border-2 border-primary dark:border-primary"
                          : ""
                      }
                      prefixIconStyle={
                        touched.firstName && errors.firstName
                          ? "text-primary opacity-100 dark:opacity-100"
                          : ""
                      }
                      value={values.firstName}
                      onChange={handleChange("firstName")}
                      onBlur={handleBlur("firstName")}
                      errors={touched.firstName && errors.firstName}
                    />

                    <FormInput
                      // labelText="Last Name"  
                      inputPlaceholder="Last Name"
                      prefixIcon="wpf:name"
                      inputType="text"
                      name="lastName"
                      inputLabelStyle={
                        touched.lastName && errors.lastName
                          ? "border-2 border-primary dark:border-primary"
                          : ""
                      }
                      prefixIconStyle={
                        touched.lastName && errors.lastName
                          ? "text-primary opacity-100 dark:opacity-100"
                          : ""
                      }
                      value={values.lastName}
                      onChange={handleChange("lastName")}
                      onBlur={handleBlur("lastName")}
                      errors={touched.lastName && errors.lastName}
                    />

                    <FormInput
                      // labelText="Business Name" 
                      inputPlaceholder="Business Name"
                      prefixIcon="mingcute:home-7-line"
                      inputType="text"
                      name="businessName"
                      inputLabelStyle={
                        touched.businessName && errors.businessName
                          ? "border-2 border-primary dark:border-primary"
                          : ""
                      }
                      prefixIconStyle={
                        touched.businessName && errors.businessName
                          ? "text-primary opacity-100 dark:opacity-100 h-5 w-5"
                          : "h-5 w-5"
                      }
                      value={values.businessName}
                      onChange={handleChange("businessName")}
                      onBlur={handleBlur("businessName")}
                      errors={touched.businessName && errors.businessName}
                    />

                    <FormInput
                      // labelText="Email"
                      inputPlaceholder="Email"
                      prefixIcon="ic:outline-email"
                      inputType="email"
                      name="email"
                      inputLabelStyle={
                        touched.email && errors.email
                          ? "border-2 border-primary dark:border-primary"
                          : ""
                      }
                      prefixIconStyle={
                        touched.email && errors.email
                          ? "text-primary opacity-100 dark:opacity-100 h-5 w-5"
                          : "h-5 w-5"
                      }
                      value={values.email}
                      onChange={handleChange("email")}
                      onBlur={handleBlur("email")}
                      errors={touched.email && errors.email}
                    />

                    <FormInput
                      // labelText="Phone Number"
                      inputPlaceholder="Phone Number"
                      prefixIcon="emojione-v1:flag-for-nigeria"
                      inputType="text"
                      name="phoneNumber"
                      inputLabelStyle={
                        touched.phoneNumber && errors.phoneNumber
                          ? "border-2 border-primary dark:border-primary"
                          : ""
                      }
                      prefixIconStyle={
                        touched.phoneNumber && errors.phoneNumber
                          ? "text-primary opacity-100 dark:opacity-100 h-5 w-5"
                          : "h-5 w-5"
                      }
                      value={values.phoneNumber}
                      onChange={handleChange("phoneNumber")}
                      onBlur={handleBlur("phoneNumber")}
                      errors={touched.phoneNumber && errors.phoneNumber}
                    />
                  </>
                ) : (
                  <>
                    <FormInput
                      // labelText="Password"
                      inputPlaceholder="Password"
                      prefixIcon="ri:lock-password-line"
                      suffixIcon={iconType}
                      inputType={inputType}
                      name="password"
                      inputLabelStyle={
                        touched.password && errors.password
                          ? "border-2 border-primary-700 dark:border-primary-700"
                          : ""
                      }
                      prefixIconStyle={
                        touched.password && errors.password
                          ? "text-primary-700 opacity-100 dark:opacity-100"
                          : ""
                      }
                      value={values.password}
                      onChange={handleChange("password")}
                      onBlur={handleBlur("password")}
                      errors={touched.password && errors.password}
                      onClick={showPassword}
                      suffixIconStyle="cursor-pointer"
                    />

                    <FormInput
                      // labelText="Confirm Password" 
                      inputPlaceholder="Confirm Password"
                      prefixIcon="ri:lock-password-line"
                      suffixIcon={iconTypeTwo}
                      inputType={inputTypeTwo}
                      name="confirmPassword"
                      inputLabelStyle={
                        touched.confirmPassword && errors.confirmPassword
                          ? "border-2 border-primary dark:border-primary"
                          : ""
                      }
                      prefixIconStyle={
                        touched.confirmPassword && errors.confirmPassword
                          ? "text-primary opacity-100 dark:opacity-100"
                          : ""
                      }
                      value={values.confirmPassword}
                      onChange={handleChange("confirmPassword")}
                      onBlur={handleBlur("confirmPassword")}
                      errors={touched.confirmPassword && errors.confirmPassword}
                      onClick={confirmPassword}
                    />

                    <ErrorFields password={values.password} />
                  </>
                )}

                <div className="mt-2">
                  {!detailsSubmitted ? (
                    <CustomButton
                      buttonType="button"
                      onClick={handleProceed}
                      disabled={
                        !values.firstName ||
                        !values.lastName ||
                        !values.businessName ||
                        !values.email ||
                        !values.phoneNumber ||
                        !!errors.firstName ||
                        !!errors.lastName ||
                        !!errors.businessName ||
                        !!errors.email ||
                        !!errors.phoneNumber ||
                        isPending
                      }
                      style={isPending ? "bg-grey" : ""}
                      buttonTitle={
                        isPending ? (
                          <Loader
                            width={20}
                            height={20}
                            bodyStyle="bg-transparent"
                          />
                        ) : (
                          "Proceed"
                        )
                      }
                    />
                  ) : (
                    <Button
                      btnVariant="primary"
                      submitType="submit"
                      disabled={
                        !values.password ||
                        !values.confirmPassword ||
                        !!errors.password ||
                        !!errors.confirmPassword ||
                        isPending
                      }
                      baseStyles={isPending ? "bg-grey" : ""}
                      text={
                        isPending ? (
                          <Loader
                            width={20}
                            height={20}
                            bodyStyle="bg-transparent"
                          />
                        ) : (
                          "Create Account"
                        )
                      }
                    />
                  )}
                </div>
              </Form>
            )}
          </Formik>
        </aside>
      </main>
    </div>
  );
};

export default SignUp;
