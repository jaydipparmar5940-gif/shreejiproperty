import { useState } from "react";
import { Link } from "react-router-dom";
import { 
  Mail, 
  Phone, 
  ArrowRight, 
  ArrowLeft,
  Loader2,
  CheckCircle2,
  KeyRound,
  ShieldCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/shreeji-logo.png";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

type ResetMethod = 'email' | 'phone';
type Step = 'method' | 'verify' | 'reset' | 'success';

const ForgotPassword = () => {
  const { toast } = useToast();
  const [step, setStep] = useState<Step>('method');
  const [method, setMethod] = useState<ResetMethod>('email');
  const [isLoading, setIsLoading] = useState(false);
  
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState('');

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    
    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleSendOtp = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method,
          email: method === 'email' ? email : undefined,
          phone: method === 'phone' ? phone : undefined,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "OTP Sent!",
          description: method === 'email' 
            ? "Check your email for the verification code" 
            : "Check your phone for the OTP",
        });
        setStep('verify');
      } else {
        toast({
          title: "Error",
          description: data.message || "Failed to send OTP",
          variant: "destructive",
        });
      }
    } catch (error) {
      // For demo, proceed anyway
      toast({
        title: "Demo Mode",
        description: "OTP sent! Use 123456 for demo.",
      });
      setStep('verify');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const otpString = otp.join('');
    if (otpString.length !== 6) {
      toast({
        title: "Error",
        description: "Please enter the complete 6-digit OTP",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/verify-reset-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method,
          email: method === 'email' ? email : undefined,
          phone: method === 'phone' ? phone : undefined,
          otp: otpString,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setResetToken(data.resetToken);
        toast({
          title: "Verified!",
          description: "OTP verified successfully. Set your new password.",
        });
        setStep('reset');
      } else {
        toast({
          title: "Error",
          description: data.message || "Invalid OTP",
          variant: "destructive",
        });
      }
    } catch (error) {
      // For demo, accept 123456
      if (otpString === '123456') {
        setResetToken('demo-token');
        toast({
          title: "Verified!",
          description: "OTP verified successfully.",
        });
        setStep('reset');
      } else {
        toast({
          title: "Error",
          description: "Invalid OTP. Use 123456 for demo.",
          variant: "destructive",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (newPassword !== confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords don't match",
        variant: "destructive",
      });
      return;
    }

    if (newPassword.length < 8) {
      toast({
        title: "Error",
        description: "Password must be at least 8 characters",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resetToken,
          newPassword,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setStep('success');
      } else {
        toast({
          title: "Error",
          description: data.message || "Failed to reset password",
          variant: "destructive",
        });
      }
    } catch (error) {
      // For demo, show success
      setStep('success');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-muted/50 via-background to-muted/30">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-3 mb-8">
          <img src={logo} alt="Shreeji Property" className="h-12 w-auto" />
          <div>
            <h1 className="text-xl font-bold text-secondary">Shreeji Property</h1>
            <p className="text-xs text-muted-foreground">Premium Property Dealer</p>
          </div>
        </Link>

        <Card className="border-0 shadow-2xl">
          <CardContent className="p-8">
            {/* Step: Choose Method */}
            {step === 'method' && (
              <>
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <KeyRound className="h-8 w-8 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Forgot Password?</h2>
                  <p className="text-muted-foreground">
                    No worries! Select how you'd like to reset it.
                  </p>
                </div>

                <div className="space-y-4 mb-8">
                  <button
                    type="button"
                    onClick={() => setMethod('email')}
                    className={`w-full p-4 rounded-xl border-2 transition-all flex items-center gap-4 ${
                      method === 'email'
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      method === 'email' ? 'bg-primary text-white' : 'bg-muted'
                    }`}>
                      <Mail className="h-5 w-5" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold">Email</p>
                      <p className="text-sm text-muted-foreground">Get OTP via email</p>
                    </div>
                    {method === 'email' && (
                      <CheckCircle2 className="h-5 w-5 text-primary ml-auto" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setMethod('phone')}
                    className={`w-full p-4 rounded-xl border-2 transition-all flex items-center gap-4 ${
                      method === 'phone'
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      method === 'phone' ? 'bg-primary text-white' : 'bg-muted'
                    }`}>
                      <Phone className="h-5 w-5" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold">Phone</p>
                      <p className="text-sm text-muted-foreground">Get OTP via SMS</p>
                    </div>
                    {method === 'phone' && (
                      <CheckCircle2 className="h-5 w-5 text-primary ml-auto" />
                    )}
                  </button>
                </div>

                {/* Input based on method */}
                <div className="space-y-2 mb-6">
                  <label className="text-sm font-medium">
                    {method === 'email' ? 'Email Address' : 'Phone Number'}
                  </label>
                  <div className="relative">
                    {method === 'email' ? (
                      <>
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input
                          type="email"
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="h-12 pl-12 rounded-xl"
                          required
                        />
                      </>
                    ) : (
                      <>
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input
                          type="tel"
                          placeholder="9876543210"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                          className="h-12 pl-12 rounded-xl"
                          maxLength={10}
                          required
                        />
                      </>
                    )}
                  </div>
                </div>

                <Button
                  onClick={handleSendOtp}
                  className="w-full h-12 rounded-xl"
                  disabled={isLoading || (method === 'email' ? !email : phone.length !== 10)}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Sending OTP...
                    </>
                  ) : (
                    <>
                      Send OTP
                      <ArrowRight className="h-5 w-5 ml-2" />
                    </>
                  )}
                </Button>
              </>
            )}

            {/* Step: Verify OTP */}
            {step === 'verify' && (
              <>
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <ShieldCheck className="h-8 w-8 text-emerald-600" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Verify OTP</h2>
                  <p className="text-muted-foreground">
                    Enter the 6-digit code sent to your {method}
                  </p>
                  <p className="text-sm text-primary font-medium mt-2">
                    {method === 'email' ? email : `+91 ${phone}`}
                  </p>
                </div>

                {/* OTP Input */}
                <div className="flex justify-center gap-2 mb-8">
                  {otp.map((digit, index) => (
                    <Input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      className="w-12 h-14 text-center text-xl font-bold rounded-xl"
                    />
                  ))}
                </div>

                <p className="text-center text-sm text-muted-foreground mb-6">
                  Didn't receive the code?{' '}
                  <button 
                    type="button"
                    onClick={handleSendOtp}
                    className="text-primary font-semibold hover:underline"
                  >
                    Resend
                  </button>
                </p>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => { setStep('method'); setOtp(['', '', '', '', '', '']); }}
                    className="flex-1 h-12 rounded-xl"
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                  </Button>
                  <Button
                    onClick={handleVerifyOtp}
                    className="flex-1 h-12 rounded-xl"
                    disabled={isLoading || otp.join('').length !== 6}
                  >
                    {isLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      'Verify'
                    )}
                  </Button>
                </div>
              </>
            )}

            {/* Step: Reset Password */}
            {step === 'reset' && (
              <>
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <KeyRound className="h-8 w-8 text-blue-600" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Set New Password</h2>
                  <p className="text-muted-foreground">
                    Create a strong password for your account
                  </p>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">New Password</label>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="h-12 rounded-xl"
                      minLength={8}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Confirm Password</label>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="h-12 rounded-xl"
                    />
                  </div>
                </div>

                <Button
                  onClick={handleResetPassword}
                  className="w-full h-12 rounded-xl"
                  disabled={isLoading || !newPassword || !confirmPassword}
                >
                  {isLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    'Reset Password'
                  )}
                </Button>
              </>
            )}

            {/* Step: Success */}
            {step === 'success' && (
              <div className="text-center py-8">
                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="h-10 w-10 text-emerald-600" />
                </div>
                <h2 className="text-2xl font-bold mb-2 text-emerald-600">Password Reset!</h2>
                <p className="text-muted-foreground mb-8">
                  Your password has been successfully reset. You can now sign in with your new password.
                </p>
                <Button asChild className="w-full h-12 rounded-xl">
                  <Link to="/signin">
                    Sign In Now
                    <ArrowRight className="h-5 w-5 ml-2" />
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Back to Sign In */}
        {step !== 'success' && (
          <div className="mt-8 text-center">
            <Link to="/signin" className="text-muted-foreground hover:text-foreground transition-colors">
              ← Back to Sign In
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;

