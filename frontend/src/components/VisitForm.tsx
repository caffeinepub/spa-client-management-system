import { useState } from 'react';
import { Plus, Loader2, CheckCircle2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useActor } from '../hooks/useActor';
import { useMutation } from '@tanstack/react-query';

interface VisitFormProps {
  mobileNumber: string;
  onVisitAdded: () => void;
}

const COMMON_PACKAGES = [
  'Swedish Massage',
  'Deep Tissue Massage',
  'Hot Stone Therapy',
  'Aromatherapy',
  'Facial Treatment',
  'Body Scrub',
  'Manicure & Pedicure',
  'Full Body Spa Package',
  'Couples Massage',
  'Custom'
];

const COMMON_SPA_CENTERS = [
  'Downtown Wellness Center',
  'Serenity Spa & Retreat',
  'Harmony Health Spa',
  'Tranquil Touch Spa',
  'Blissful Body Spa',
  'Custom'
];

export default function VisitForm({ mobileNumber, onVisitAdded }: VisitFormProps) {
  const [paymentAmount, setPaymentAmount] = useState('');
  const [packageName, setPackageName] = useState('');
  const [customPackage, setCustomPackage] = useState('');
  const [therapistName, setTherapistName] = useState('');
  const [spaCenterName, setSpaCenterName] = useState('');
  const [customSpaCenter, setCustomSpaCenter] = useState('');
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const { actor } = useActor();

  const addVisitMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Backend not initialized');
      
      const finalPackage = packageName === 'Custom' ? customPackage : packageName;
      const finalSpaCenter = spaCenterName === 'Custom' ? customSpaCenter : spaCenterName;
      
      await actor.addVisit(
        mobileNumber,
        BigInt(Math.round(parseFloat(paymentAmount) * 100)),
        finalPackage,
        therapistName,
        finalSpaCenter
      );
    },
    onSuccess: () => {
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        resetForm();
        onVisitAdded();
      }, 2000);
    },
    onError: (err) => {
      setError('Failed to add visit. Please try again.');
      console.error(err);
    }
  });

  const resetForm = () => {
    setPaymentAmount('');
    setPackageName('');
    setCustomPackage('');
    setTherapistName('');
    setSpaCenterName('');
    setCustomSpaCenter('');
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
      setError('Please enter a valid payment amount');
      return;
    }

    const finalPackage = packageName === 'Custom' ? customPackage : packageName;
    if (!finalPackage) {
      setError('Please select or enter a package name');
      return;
    }

    if (!therapistName.trim()) {
      setError('Please enter the therapist name');
      return;
    }

    const finalSpaCenter = spaCenterName === 'Custom' ? customSpaCenter : spaCenterName;
    if (!finalSpaCenter) {
      setError('Please select or enter a spa center name');
      return;
    }

    addVisitMutation.mutate();
  };

  if (showSuccess) {
    return (
      <Card className="shadow-soft border-primary/20 bg-gradient-to-br from-card to-primary/5">
        <CardContent className="pt-12 pb-12 text-center">
          <CheckCircle2 className="w-16 h-16 text-primary mx-auto mb-4" />
          <h3 className="text-2xl font-display font-semibold text-foreground mb-2">
            Visit Recorded!
          </h3>
          <p className="text-muted-foreground">
            The visit has been successfully added to the client's history.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-soft">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Plus className="w-5 h-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-xl font-display">Record New Visit</CardTitle>
            <CardDescription>Add details for the current spa session</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="payment">Payment Amount ($)</Label>
              <Input
                id="payment"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                disabled={addVisitMutation.isPending}
                className="text-lg"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="therapist">Therapist Name</Label>
              <Input
                id="therapist"
                type="text"
                placeholder="Enter therapist name"
                value={therapistName}
                onChange={(e) => setTherapistName(e.target.value)}
                disabled={addVisitMutation.isPending}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="package">Package / Service</Label>
            <Select value={packageName} onValueChange={setPackageName} disabled={addVisitMutation.isPending}>
              <SelectTrigger id="package">
                <SelectValue placeholder="Select a package" />
              </SelectTrigger>
              <SelectContent>
                {COMMON_PACKAGES.map((pkg) => (
                  <SelectItem key={pkg} value={pkg}>
                    {pkg}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {packageName === 'Custom' && (
              <Input
                type="text"
                placeholder="Enter custom package name"
                value={customPackage}
                onChange={(e) => setCustomPackage(e.target.value)}
                disabled={addVisitMutation.isPending}
                className="mt-2"
              />
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="spa">Spa Center</Label>
            <Select value={spaCenterName} onValueChange={setSpaCenterName} disabled={addVisitMutation.isPending}>
              <SelectTrigger id="spa">
                <SelectValue placeholder="Select spa center" />
              </SelectTrigger>
              <SelectContent>
                {COMMON_SPA_CENTERS.map((spa) => (
                  <SelectItem key={spa} value={spa}>
                    {spa}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {spaCenterName === 'Custom' && (
              <Input
                type="text"
                placeholder="Enter custom spa center name"
                value={customSpaCenter}
                onChange={(e) => setCustomSpaCenter(e.target.value)}
                disabled={addVisitMutation.isPending}
                className="mt-2"
              />
            )}
          </div>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">
              {error}
            </p>
          )}

          <Button
            type="submit"
            className="w-full"
            size="lg"
            disabled={addVisitMutation.isPending}
          >
            {addVisitMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Recording Visit...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 mr-2" />
                Record Visit
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

