//import * as Razorpay from 'razorpay';
import Razorpay from 'razorpay';

export function instance() {
  const RazorpayConfig = {
    key_id: process.env.SWC_APP_ID,
    key_secret: process.env.SWC_APP_CERTIFICATE,
  };

  return new Razorpay(RazorpayConfig);
}
