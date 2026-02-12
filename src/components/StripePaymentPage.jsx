import React, { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";

const stripePromise = loadStripe("pk_test_your_publishable_key_here");

// ------------------
// Checkout Form
// ------------------
const CheckoutForm = ({ totalAmount }) => {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    try {
      const { data } = await axios.post(
        "http://localhost:5000/create-payment-intent",
        {
          amount: totalAmount,
          currency: "usd"
        }
      );

      const result = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: { email },
        }
      });

      if (result.error) {
        setMessage(result.error.message);
      } else if (result.paymentIntent.status === "succeeded") {
        navigate("/success");
      }
    } catch (err) {
      console.log(err);
      setMessage("Payment failed ❌");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto p-6 bg-white rounded shadow">
      <h2 className="text-xl font-bold mb-4">Pay with Card (USD)</h2>

      <p className="mb-4 font-semibold">
        Total: ${totalAmount.toFixed(2)}
      </p>

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        className="w-full p-2 border rounded mb-3"
        required
      />

      <div className="border p-2 rounded mb-3">
        <CardElement />
      </div>

      <button
        type="submit"
        disabled={!stripe}
        className="w-full bg-blue-600 text-white py-2 rounded"
      >
        Pay ${totalAmount.toFixed(2)}
      </button>

      {message && <p className="mt-4 text-center">{message}</p>}
    </form>
  );
};

// ------------------
// Main Page
// ------------------
const StripePaymentPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const totalAmount = location.state?.totalAmount;

  console.log("Stripe page state:", location.state);

  if (!totalAmount) {
    return (
      <div className="text-center mt-10">
        <h2>No order found</h2>
        <button
          onClick={() => navigate("/cart")}
          className="mt-4 bg-blue-500 text-white px-4 py-2 rounded"
        >
          Back to Cart
        </button>
      </div>
    );
  }

  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm totalAmount={totalAmount} />
    </Elements>
  );
};

export default StripePaymentPage;
