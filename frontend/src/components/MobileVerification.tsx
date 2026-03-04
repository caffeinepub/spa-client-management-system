import { useState } from 'react';
import { Smartphone, Shield, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { InputOTP, InputOTPGroup, InputOTPSlot } from './ui/input-otp';
import { useActor } from '../hooks/useActor';
import { useMutation } from '@tanstack/react-query';

interface MobileVerificationProps {
  onSuccess: (mobile: string, name: string) => void;
}

export default function MobileVerification({ onSuccess }: MobileVerificationProps) {
  const [mobileNumber, setMobileNumber] = useState('');
  const [clientName, setClientName] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [error, setError] = useState('');
  const { actor } = useActor();

  const checkClientMutation = useMutation({
    mutationFn: async (mobile: string) => {
      if (!actor) throw new Error('Backend not initialized');
      try {
        const client = await actor.getClient(mobile);
        return { exists: true, client };
      } catch (err) {
        return { exists: false, client: null };
      }
    }
  });

  const addClientMutation = useMutation({
    mutationFn: async ({ mobile, name }: { mobile: string; name: string }) => {
      if (!actor) throw new Error('Backend not initialized');
      await actor.addClient(mobile, name);
    }
  });

  const handleSendOtp = async () => {
    setError('');
    
    if (!mobileNumber || mobileNumber.length < 10) {
      setError('Please enter a valid mobile number');
      return;
    }

    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(otp);
    setOtpSent(true);
    
    // In a real app, this would be sent via SMS
    console.log('Generated OTP:', otp);
    
    // Show OTP in UI for demo purposes
    setTimeout(() => {
      alert(`Demo OTP: ${otp}\n\nIn production, this would be sent via SMS.`);
    }, 100);
  };

  const handleVerifyOtp = async () => {
    setError('');

    if (enteredOtp !== generatedOtp) {
      setError('Invalid OTP. Please try again.');
      return;
    }

    if (!clientName.trim()) {
      setError('Please enter your name');
      return;
    }

    try {
      // Check if client exists
      const result = await checkClientMutation.mutateAsync(mobileNumber);
      
      if (!result.exists) {
        // Add new client
        await addClientMutation.mutateAsync({ mobile: mobileNumber, name: clientName });
      }

      // Success - use existing name if client exists, otherwise use entered name
      const finalName = result.exists && result.client ? result.client.name : clientName;
      onSuccess(mobileNumber, finalName);
    } catch (err) {
      setError('Failed to verify. Please try again.');
      console.error(err);
    }
  };

  const isLoading = checkClientMutation.isPending || addClientMutation.isPending;

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-16rem)] animate-fade-in">
      <Card className="w-full max-w-md shadow-soft">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-glow mb-2">
            {otpSent ? (
              <Shield className="w-8 h-8 text-primary-foreground" />
            ) : (
              <Smartphone className="w-8 h-8 text-primary-foreground" />
            )}
          </div>
          <CardTitle className="text-2xl font-display">
            {otpSent ? 'Verify OTP' : 'Welcome'}
          </CardTitle>
          <CardDescription>
            {otpSent
              ? 'Enter the verification code sent to your mobile'
              : 'Enter your mobile number to continue'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {!otpSent ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="mobile">Mobile Number</Label>
                <Input
                  id="mobile"
                  type="tel"
                  placeholder="+1 (555) 000-0000"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  className="text-lg"
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Your Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="text-lg"
                  disabled={isLoading}
                />
              </div>
              {error && (
                <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">
                  {error}
                </p>
              )}
              <Button
                onClick={handleSendOtp}
                className="w-full"
                size="lg"
                disabled={isLoading}
              >
                Send OTP
              </Button>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="otp" className="text-center block">
                  Enter 6-Digit Code
                </Label>
                <div className="flex justify-center">
                  <InputOTP
                    maxLength={6}
                    value={enteredOtp}
                    onChange={setEnteredOtp}
                    disabled={isLoading}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                      <InputOTPSlot index={3} />
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                    </InputOTPGroup>
                  </InputOTP>
                </div>
              </div>
              {error && (
                <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">
                  {error}
                </p>
              )}
              <div className="space-y-3">
                <Button
                  onClick={handleVerifyOtp}
                  className="w-full"
                  size="lg"
                  disabled={enteredOtp.length !== 6 || isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    'Verify & Continue'
                  )}
                </Button>
                <Button
                  onClick={() => {
                    setOtpSent(false);
                    setEnteredOtp('');
                    setError('');
                  }}
                  variant="ghost"
                  className="w-full"
                  disabled={isLoading}
                >
                  Change Number
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

