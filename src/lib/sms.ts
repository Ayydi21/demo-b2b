import axios from "axios";

export async function sendPhoneOtp(
  phone: string,
  otp: string
) {
  return axios.post(
    "https://control.msg91.com/api/v5/otp",
    {
      mobile: `91${phone}`,
      otp,
    },
    {
      headers: {
        authkey:
          process.env.MSG91_AUTH_KEY!,
      },
    }
  );
}