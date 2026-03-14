import { useState } from 'react';
import { useAppStore } from '@/stores/appStore';
import { t } from '@/utils/translations';
import { Language } from '@/types/flood';
import { Phone, MapPin, Globe, CheckCircle, Send, Users } from 'lucide-react';
import { toast } from 'sonner';

export default function Register() {
  const { language, stationsData, users, registerUser } = useAppStore();
  const [phone, setPhone] = useState('');
  const [prefLang, setPrefLang] = useState<Language>(language);
  const [selectedStations, setSelectedStations] = useState<string[]>([]);
  const [locationLabel, setLocationLabel] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [code, setCode] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || phone.length < 10) {
      toast.error('Please enter a valid phone number');
      return;
    }
    if (!locationLabel.trim()) {
      toast.error('Please enter your town or community');
      return;
    }
    if (!selectedStations.length) {
      toast.error('Select at least one station to follow');
      return;
    }
    setVerifying(true);
    toast.info('Verification code sent! (Demo: use 1234)');
  };

  const handleVerify = () => {
    if (code === '1234') {
      registerUser({
        phone,
        language: prefLang,
        subscribedStations: selectedStations,
        locationLabel: locationLabel.trim(),
      });
      setSubmitted(true);
      toast.success(t('register.success', language));
    } else {
      toast.error('Invalid code. Try 1234 for demo.');
    }
  };

  const toggleStation = (id: string) => {
    setSelectedStations(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  if (submitted) {
    const followedStations = stationsData.filter(station => selectedStations.includes(station.id));
    return (
      <div className="container max-w-md py-20 text-center space-y-4">
        <CheckCircle className="w-16 h-16 text-risk-green mx-auto mb-4" />
        <h2 className="text-xl font-bold text-foreground mb-2">{t('register.success', language)}</h2>
        <p className="text-muted-foreground text-sm">You'll receive flood alerts for your selected stations via SMS.</p>
        <div className="rounded-lg border border-border bg-card p-4 text-left">
          <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Subscription summary</p>
          <p className="text-sm text-foreground mb-1">{phone}</p>
          <p className="text-sm text-muted-foreground mb-3">{locationLabel}</p>
          <div className="flex flex-wrap gap-2">
            {followedStations.map(station => (
              <span key={station.id} className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-foreground">
                {station.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-lg py-8 px-4">
      <h1 className="text-2xl font-bold text-foreground mb-6">{t('register.title', language)}</h1>
      <div className="mb-6 rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-2 text-foreground font-medium mb-1">
          <Users className="w-4 h-4 text-primary" />
          Browser-stored demo registry
        </div>
        <p>{users.filter(user => user.verified).length} verified households are already subscribed in this browser session.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Phone */}
        <div>
          <label className="text-sm font-medium text-foreground flex items-center gap-1.5 mb-2">
            <Phone className="w-4 h-4" />
            {t('register.phone', language)}
          </label>
          <input
            type="tel"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="+254 7XX XXX XXX"
            className="w-full px-4 py-2.5 rounded-lg border border-input bg-card text-foreground focus:ring-2 focus:ring-ring focus:border-transparent outline-none"
            disabled={verifying}
          />
        </div>

        {/* Language */}
        <div>
          <label className="text-sm font-medium text-foreground flex items-center gap-1.5 mb-2">
            <Globe className="w-4 h-4" />
            {t('register.language', language)}
          </label>
          <select
            value={prefLang}
            onChange={e => setPrefLang(e.target.value as Language)}
            className="w-full px-4 py-2.5 rounded-lg border border-input bg-card text-foreground focus:ring-2 focus:ring-ring outline-none"
            disabled={verifying}
          >
            <option value="en">English</option>
            <option value="sw">Kiswahili</option>
            <option value="hi">हिन्दी</option>
          </select>
        </div>

        {/* Station selection */}
        <div>
          <label className="text-sm font-medium text-foreground flex items-center gap-1.5 mb-2">
            <MapPin className="w-4 h-4" />
            Community / town
          </label>
          <input
            type="text"
            value={locationLabel}
            onChange={e => setLocationLabel(e.target.value)}
            placeholder="e.g. Ahero, Garissa Town, Budalangi"
            className="w-full px-4 py-2.5 rounded-lg border border-input bg-card text-foreground focus:ring-2 focus:ring-ring focus:border-transparent outline-none"
            disabled={verifying}
          />
        </div>

        <div>
          <label className="text-sm font-medium text-foreground flex items-center gap-1.5 mb-2">
            <MapPin className="w-4 h-4" />
            Nearby Stations
          </label>
          <div className="grid grid-cols-2 gap-2">
            {stationsData.filter(s => s.status === 'active').map(s => (
              <button
                key={s.id}
                type="button"
                onClick={() => toggleStation(s.id)}
                className={`text-left text-sm p-3 rounded-lg border transition-colors ${
                  selectedStations.includes(s.id)
                    ? 'border-primary bg-primary/10 text-foreground'
                    : 'border-border bg-card text-muted-foreground hover:border-primary/50'
                }`}
                disabled={verifying}
              >
                <span className="font-medium">{s.name}</span>
                <span className="block text-xs">{s.river}</span>
              </button>
            ))}
          </div>
        </div>

        {!verifying ? (
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-lg py-3 font-medium hover:opacity-90 transition"
          >
            <Send className="w-4 h-4" />
            {t('register.submit', language)}
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Enter verification code sent to {phone}:</p>
            <input
              type="text"
              value={code}
              onChange={e => setCode(e.target.value)}
              placeholder="Enter 4-digit code"
              maxLength={4}
              className="w-full px-4 py-2.5 rounded-lg border border-input bg-card text-foreground text-center text-lg tracking-widest focus:ring-2 focus:ring-ring outline-none"
            />
            <button
              type="button"
              onClick={handleVerify}
              className="w-full bg-primary text-primary-foreground rounded-lg py-3 font-medium hover:opacity-90 transition"
            >
              Verify & Register
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
