import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { BrowserRouter, Navigate, NavLink, Outlet, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { User } from '@supabase/supabase-js'
import {
  ArrowRight, Bell, ChevronRight, Heart, Home, House, Store,
  Menu, Search, Settings, ShoppingBag, ShoppingCart,
  UserRound, X,
} from 'lucide-react'
import { legacyRouteRedirects } from './routeConfig'
import { getPasswordValidationError, isValidPhoneNumber } from './authValidation'
import { protectedPageRoutes } from './pageRoutes'
import { supabase, supabaseConfigError } from './supabaseClient'
import './App.css'

function Brand({ compact = false }: { compact?: boolean }) {
  return <span className="brand"><img src="/school-logo.jpg" alt="Federal University Gashua" />{!compact && <span><strong>FUGA</strong><b>STORE</b></span>}</span>
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const cartCount = (() => {
    try {
      return JSON.parse(localStorage.getItem('fuga_cart') || '[]').length
    } catch {
      return 0
    }
  })()
  return (
    <header className="topbar">
      <NavLink className="brand-link" to="/" aria-label="FUGA Store home"><Brand /></NavLink>
      <nav className={menuOpen ? 'desktop-nav open' : 'desktop-nav'} aria-label="Main navigation">
        <NavLink to="/marketplace" onClick={() => setMenuOpen(false)}>Marketplace</NavLink><NavLink to="/services" onClick={() => setMenuOpen(false)}>Services</NavLink><NavLink to="/accommodation" onClick={() => setMenuOpen(false)}>Accommodation</NavLink><NavLink to="/help" onClick={() => setMenuOpen(false)}>Help</NavLink>
      </nav>
      <div className="header-actions">
        <button className="icon-button" aria-label="Search marketplace" onClick={() => navigate('/search')}><Search size={20} /></button>
        <NavLink className="icon-button cart-button" to="/cart" aria-label="Shopping cart"><ShoppingCart size={20} />{cartCount > 0 && <span>{cartCount}</span>}</NavLink>
        <NavLink className="sign-in" to="/account">Account</NavLink>
        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu" aria-expanded={menuOpen}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
    </header>
  )
}

function PageLayout() {
  return <><Header /><Outlet /><Footer /></>
}

function Footer() {
  return <footer><div className="footer-brand"><Brand /><p>Trusted products, services and accommodation for the FUGA community.</p></div><div><h4>Marketplace</h4><NavLink to="/marketplace">Products</NavLink><NavLink to="/services">Services</NavLink><NavLink to="/accommodation">Accommodation</NavLink><NavLink to="/search">Search</NavLink></div><div><h4>Account</h4><NavLink to="/login">Sign in</NavLink><NavLink to="/register">Create account</NavLink><NavLink to="/vendor/apply">Become a vendor</NavLink><NavLink to="/property-agent/apply">Become an agent</NavLink><NavLink to="/help">Support</NavLink><NavLink to="/contact">Contact</NavLink></div><div><h4>Policies</h4><NavLink to="/about">About</NavLink><NavLink to="/terms">Terms and rules</NavLink><NavLink to="/privacy">Privacy</NavLink><NavLink to="/refund-policy">Refunds and cancellations</NavLink><NavLink to="/collection-delivery-policy">Collection and delivery</NavLink></div></footer>
}

function HomePage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = search.trim()
    navigate(query ? `/marketplace?q=${encodeURIComponent(query)}` : '/marketplace')
  }
  return (
    <main>
      <section className="hero-section">
        <div className="hero-copy"><motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><span className="eyebrow">FUGA COMMUNITY MARKETPLACE</span><h1>Everything you need, <em>close to campus.</em></h1><p>Discover products, services and accommodation from the FUGA community.</p></motion.div><form className="hero-search" onSubmit={submitSearch}><Search size={20} /><input aria-label="Search marketplace" placeholder="Search products, services or accommodation" value={search} onChange={(event) => setSearch(event.target.value)} /><button type="submit">Search</button></form><div className="trust-row"><span><b>Local</b> marketplace</span><span><b>Clear</b> payment steps</span><span><b>Campus</b> support</span></div></div>
        <motion.div className="hero-visual" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.12 }}><div className="hero-image"><img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=85" alt="Students on campus" /></div><div className="floating-card"><span className="floating-icon"><ShoppingBag size={20} /></span><div><small>FUGA community</small><strong>Shop, request, discover</strong></div></div></motion.div>
      </section>
      <section className="category-strip">{[['Marketplace', 'Products and campus essentials'], ['Services', 'Request a quote from a provider'], ['Accommodation', 'Explore places near campus'], ['Support', 'Get help with your account']].map(([title, copy], index) => <button key={title} onClick={() => navigate(title === 'Services' ? '/services' : title === 'Accommodation' ? '/accommodation' : title === 'Support' ? '/help' : '/marketplace')}><span>{String(index + 1).padStart(2, '0')}</span><div><strong>{title}</strong><small>{copy}</small></div><ChevronRight size={18} /></button>)}</section>
      <section className="section-block"><div className="section-heading"><div><span className="eyebrow">MARKETPLACE</span><h2>Find what you need</h2></div><button className="text-button" onClick={() => navigate('/marketplace')}>Browse marketplace <ArrowRight size={17} /></button></div><FeaturePendingInline title="Live product listings are being connected" description="Product cards will appear when the existing Supabase catalog schema and access policies have been reviewed." /></section>
      <section className="service-banner"><div><span className="eyebrow">NEED A HAND?</span><h2>Explore services and accommodation</h2><p>See the available information while live provider listings are being connected.</p></div><button onClick={() => navigate('/services')}>Explore services <ArrowRight size={17} /></button></section>
      <section className="section-block home-provider-links"><div className="section-heading"><div><span className="eyebrow">JOIN THE MARKETPLACE</span><h2>Offer services or accommodation</h2></div></div><div className="provider-link-grid"><NavLink to="/vendor/apply"><Store size={20} /><span><strong>Become a vendor</strong><small>Review the application requirements</small></span><ArrowRight size={17} /></NavLink><NavLink to="/property-agent/apply"><House size={20} /><span><strong>Become a property agent</strong><small>Learn how property listings are reviewed</small></span><ArrowRight size={17} /></NavLink></div></section>
    </main>
  )
}

function MarketplacePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('q') ?? ''
  function updateSearch(value: string) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set('q', value)
    else next.delete('q')
    setSearchParams(next, { replace: true })
  }
  return <main className="page-container"><div className="page-heading"><span className="eyebrow">MARKETPLACE</span><h1>Products</h1><p>Browse product listings from FUGA vendors.</p></div><div className="catalog-toolbar"><label className="catalog-search"><Search size={18} /><input value={search} onChange={(event) => updateSearch(event.target.value)} placeholder="Search products" /></label></div><FeaturePendingPanel title="Catalog results are unavailable" description="Search is ready, but product records, categories, prices and stock will only be shown after the existing Supabase schema and RLS policies are reviewed. No sample listings are displayed." backTo="/" backLabel="Back to home" /></main>
}

function ProductPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  return <main className="page-container"><button className="back-button" onClick={() => navigate('/marketplace')}>Back to marketplace</button><FeaturePendingPanel title="Product details are not available yet" description={`Listing ${id ?? ''} cannot be verified until live product data and access rules are reviewed. Add-to-cart, stock and favourites actions are disabled so no false order can be created.`} backTo="/marketplace" backLabel="Browse marketplace" /></main>
}

function CartPage() {
  const navigate = useNavigate()
  const [cartIds, setCartIds] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('fuga_cart') || '[]') as number[]
    } catch {
      return [] as number[]
    }
  })

  if (cartIds.length === 0) {
    return (
      <main className="page-container cart-page">
        <div className="page-heading"><span className="eyebrow">YOUR CART</span><h1>Shopping cart</h1></div>
        <div className="empty-cart">
          <span><ShoppingCart size={30} /></span>
          <h2>Your cart is empty</h2>
          <p>Browse the marketplace and add products you want to purchase.</p>
          <button className="primary-button" onClick={() => navigate('/marketplace')}>Browse marketplace <ArrowRight size={18} /></button>
        </div>
      </main>
    )
  }

  return <main className="page-container cart-page"><div className="page-heading"><span className="eyebrow">YOUR CART</span><h1>Shopping cart</h1></div><FeaturePendingPanel title="Saved cart items need catalog verification" description="Your saved cart reference is preserved in this browser, but its product, stock and price details cannot be verified while the live catalog schema is being reviewed. No items were removed." backTo="/marketplace" backLabel="Browse marketplace" /><button className="secondary-button" onClick={() => { localStorage.removeItem('fuga_cart'); setCartIds([]) }}>Clear saved cart references</button><p className="form-hint">Clearing removes only this browser's saved cart references. It does not affect any order.</p></main>
}

function CheckoutPage() {
  return <RouteNoticePage
    eyebrow="CHECKOUT"
    title="Checkout is not available yet"
    description="Order creation and payment confirmation are not connected to the live backend. No order or payment will be submitted."
    backTo="/cart"
    backLabel="Return to cart"
  />
}

function ServicesPage() {
  return <main className="page-container"><div className="page-heading"><span className="eyebrow">LOCAL SERVICES</span><h1>Services</h1><p>Explore providers and request a quote.</p></div><FeaturePendingPanel title="Service listings are waiting for schema review" description="No provider names, prices or availability are shown until the live service data model and permissions are confirmed." backTo="/help" backLabel="Visit help" /></main>
}

function ServiceRequestPage() {
  const { serviceId } = useParams()
  return <RouteNoticePage
    eyebrow="SERVICE REQUEST"
    title={serviceId ? `Service ${serviceId}` : 'Service details'}
    description="Provider listings, quotations and requests depend on the live service schema and RLS policies. No request has been submitted."
    backTo="/services"
    backLabel="Back to services"
  />
}

function AccommodationPage() {
  return <main className="page-container"><div className="page-heading"><span className="eyebrow">FIND A PLACE</span><h1>Accommodation</h1><p>Browse agent listings and request an inspection.</p></div><FeaturePendingPanel title="Property listings are waiting for schema review" description="Property details, availability, fees and agent contact information will be shown only after the live schema and access rules have been reviewed." backTo="/help" backLabel="Visit help" /></main>
}

function InspectionRequestPage() {
  const { propertyId } = useParams()
  return <RouteNoticePage
    eyebrow="PROPERTY INSPECTION"
    title={`Property ${propertyId ?? ''}`}
    description="Property and inspection data are waiting for schema review. No inspection request has been submitted."
    backTo="/accommodation"
    backLabel="Back to accommodation"
  />
}

function LoginPage() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (!supabase) {
        setError(supabaseConfigError ?? 'Sign-in is unavailable until Supabase is configured.')
        return
      }
      const form = new FormData(event.currentTarget)
      const email = String(form.get('email') ?? '')
      const password = String(form.get('password') ?? '')
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password })
      if (signInError || !data.user) {
        setError(signInError?.message ?? 'Unable to sign in. Please try again.')
        return
      }

      const accountType = data.user.user_metadata?.account_type
      if (accountType === 'vendor') navigate('/vendor')
      else if (accountType === 'property_agent') navigate('/agent')
      else if (accountType === 'admin') navigate('/admin')
      else navigate('/account')
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Sign-in failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleLogin}>
        <Brand />
        <div><span className="eyebrow">WELCOME BACK</span><h1>Sign in to FUGA Store</h1><p className="auth-intro">Sign in to your FUGA STORE account.</p></div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <label>Email address<input name="email" type="email" required placeholder="name@example.com" /></label>
        <label>Password
          <div className="password-field"><input name="password" type={showPassword ? 'text' : 'password'} required placeholder="Enter your password" /><button type="button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Hide' : 'Show'}</button></div>
        </label>
        <div className="login-options"><label className="remember-check"><input type="checkbox" name="remember" /> Remember me</label><button type="button" className="inline-link" onClick={() => navigate('/forgot-password')}>Forgot password?</button></div>
        <button className="primary-button" type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'} {!loading && <ArrowRight size={18} />}</button>
        <p>New to FUGA Store? <button type="button" className="inline-link" onClick={() => navigate('/register')}>Create a customer account</button></p>
        <div className="login-choice-links"><button type="button" onClick={() => navigate('/vendor/apply')}>Want to sell? Apply as a vendor</button><button type="button" onClick={() => navigate('/property-agent/apply')}>Want to list property? Apply as an agent</button></div>
      </form>
    </main>
  )
}

function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '')
    if (!supabase) {
      setError(supabaseConfigError ?? 'Password recovery becomes available after Supabase is configured.')
      return
    }

    setLoading(true)
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (resetError) {
        setError(resetError.message)
        return
      }
      setSubmitted(true)
    } catch (resetError) {
      setError(resetError instanceof Error ? resetError.message : 'Could not send the reset link. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return <main className="auth-page"><form className="auth-card" onSubmit={handleSubmit}><Brand /><span className="eyebrow">ACCOUNT RECOVERY</span><h1>Forgot password?</h1>{submitted ? <div className="registration-success" role="status"><p>If an account exists for that address, a password reset link has been sent.</p></div> : <><p className="auth-intro">Enter your email address and we will send a secure reset link.</p>{error && <div className="form-error" role="alert">{error}</div>}<label>Email address<input name="email" type="email" required placeholder="name@example.com" /></label><button className="primary-button" type="submit" disabled={loading}>{loading ? 'Sending link…' : 'Send reset link'} {!loading && <ArrowRight size={18} />}</button></>}</form></main>
}

function ResetPasswordPage() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const form = new FormData(event.currentTarget)
    const password = String(form.get('password') ?? '')
    const confirmPassword = String(form.get('confirmPassword') ?? '')
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    const passwordError = getPasswordValidationError(password)
    if (passwordError) {
      setError(passwordError)
      return
    }
    if (!supabase) {
      setError(supabaseConfigError ?? 'Password updates require Supabase configuration.')
      return
    }
    setLoading(true)
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) {
        setError(updateError.message)
        return
      }
      setSaved(true)
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Could not update your password. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return <main className="auth-page"><form className="auth-card" onSubmit={handleSubmit}><Brand /><span className="eyebrow">SECURE YOUR ACCOUNT</span><h1>Choose a new password</h1>{error && <div className="form-error" role="alert">{error}</div>}{saved ? <><p className="auth-intro">Your password has been updated.</p><button className="primary-button" type="button" onClick={() => navigate('/login')}>Return to sign in</button></> : <><label>New password<input name="password" type="password" required minLength={8} autoComplete="new-password" /></label><ul className="password-requirements"><li>At least 8 characters</li><li>One uppercase letter</li><li>One number</li></ul><label>Confirm new password<input name="confirmPassword" type="password" required minLength={8} autoComplete="new-password" /></label><button className="primary-button" type="submit" disabled={loading}>{loading ? 'Updating password…' : 'Update password'}</button></>}</form></main>
}

function VerifyEmailPage() {
  const [message, setMessage] = useState(supabase ? 'Checking your verification link…' : supabaseConfigError ?? 'Email verification will work after Supabase is configured.')
  const navigate = useNavigate()
  useEffect(() => {
    const client = supabase
    if (!client) return
    const auth = client.auth
    let active = true
    async function checkSession() {
      const { data, error } = await auth.getSession()
      if (!active) return
      if (error) setMessage(error.message)
      else if (data.session) setMessage('Your email is verified. You can now sign in.')
      else setMessage('Use the verification link sent to your email, then sign in.')
    }
    void checkSession()
    return () => { active = false }
  }, [])
  return <main className="auth-page"><div className="auth-card"><Brand /><span className="eyebrow">EMAIL VERIFICATION</span><h1>Verify your email</h1><p className="auth-intro">{message}</p><button className="primary-button" onClick={() => navigate('/login')}>Continue to sign in <ArrowRight size={18} /></button></div></main>
}

function RegisterPage() {
  const navigate = useNavigate()
  const [submitted, setSubmitted] = useState(false)
  const [verificationRequired, setVerificationRequired] = useState(true)
  const [error, setError] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (loading) return

    const form = new FormData(event.currentTarget)
    const passwordValue = String(form.get('password') ?? '')
    const confirmPasswordValue = String(form.get('confirmPassword') ?? '')
    const phoneNumber = String(form.get('phone') ?? '')

    if (passwordValue !== confirmPasswordValue) {
      setError('Passwords do not match.')
      return
    }
    const passwordError = getPasswordValidationError(passwordValue)
    if (passwordError) {
      setError(passwordError)
      return
    }
    if (!isValidPhoneNumber(phoneNumber)) {
      setError('Enter a phone number containing between 7 and 15 digits.')
      return
    }
    if (!supabase) {
      setError(supabaseConfigError ?? 'Account creation is unavailable until Supabase is configured.')
      return
    }

    const email = String(form.get('email') ?? '')
    const firstName = String(form.get('firstName') ?? '').trim()
    const lastName = String(form.get('lastName') ?? '').trim()
    const phone = `${String(form.get('countryCode') ?? '+234')} ${phoneNumber}`.trim()
    setLoading(true)
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password: passwordValue,
        options: {
          emailRedirectTo: `${window.location.origin}/verify-email`,
          data: { first_name: firstName, last_name: lastName, phone, account_type: 'customer' },
        },
      })

      if (signUpError) {
        setError(signUpError.message)
        return
      }
      setVerificationRequired(!data.session)
      setSubmitted(true)
    } catch (signUpError) {
      setError(signUpError instanceof Error ? signUpError.message : 'Account creation failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page registration-page">
      <div className="auth-card register-card">
        <Brand />
        <div>
          <span className="eyebrow">CUSTOMER REGISTRATION</span>
          <h1>Create your customer account</h1>
          <p className="auth-intro">Shop products, request services and discover properties on FUGA STORE.</p>
        </div>
        {submitted ? (
          <div className="registration-success" role="status">
            <div className="success-mark">✓</div>
            <h2>{verificationRequired ? 'Check your email' : 'Account created'}</h2>
            <p>{verificationRequired ? 'If this address is eligible for registration, Supabase will send a verification link. Verify the address before signing in.' : 'Your account was created. Continue to your account dashboard.'}</p>
            <button className="primary-button" onClick={() => navigate(verificationRequired ? '/login' : '/account')}>{verificationRequired ? 'Continue to sign in' : 'Continue to account'} <ArrowRight size={18} /></button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && <div className="form-error" role="alert">{error}</div>}
            <div className="form-grid registration-grid">
              <label>First name<input name="firstName" required placeholder="Enter first name" /></label>
              <label>Last name<input name="lastName" required placeholder="Enter last name" /></label>
            </div>
            <label>Email address<input name="email" type="email" required placeholder="name@example.com" /></label>
            <label>Phone number
              <span className="phone-input"><select name="countryCode" aria-label="Country code" defaultValue="+234"><option value="+234">NG +234</option><option value="+1">US +1</option><option value="+44">UK +44</option></select><input name="phone" type="tel" required placeholder="801 234 5678" /></span>
            </label>
            <label>Password
              <span className="password-field"><input name="password" type={showPassword ? 'text' : 'password'} required minLength={8} autoComplete="new-password" placeholder="Create a strong password" value={password} onChange={(event) => setPassword(event.target.value)} /><button type="button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Hide' : 'Show'}</button></span>
            </label>
            <ul className="password-requirements" aria-label="Password requirements">
              <li className={password.length >= 8 ? 'met' : ''}>At least 8 characters</li><li className={/[A-Z]/.test(password) ? 'met' : ''}>One uppercase letter</li><li className={/[0-9]/.test(password) ? 'met' : ''}>One number</li>
            </ul>
            <label>Confirm password
              <span className="password-field"><input name="confirmPassword" type={showPassword ? 'text' : 'password'} required minLength={8} autoComplete="new-password" placeholder="Repeat your password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></span>
            </label>
            {confirmPassword && <p className={password === confirmPassword ? 'match-message' : 'mismatch-message'}>{password === confirmPassword ? 'Passwords match.' : 'Passwords do not match yet.'}</p>}
            <label className="terms-check">
              <input name="terms" type="checkbox" required />
              <span>I agree to the <NavLink to="/terms">Terms and Conditions</NavLink>. I have read the <NavLink to="/privacy">Privacy Policy</NavLink>.</span>
            </label>
            <button className="primary-button" type="submit" disabled={loading}>{loading ? 'Creating account…' : 'Create account'} {!loading && <ArrowRight size={18} />}</button>
            <p>Already have an account? <button type="button" className="inline-link" onClick={() => navigate('/login')}>Sign in</button></p>
            <p>Want to sell on FUGA STORE? <button type="button" className="inline-link" onClick={() => navigate('/vendor/apply')}>Apply as a vendor</button></p>
          </form>
        )}
      </div>
    </main>
  )
}

function RouteNoticePage({ eyebrow, title, description, backTo, backLabel }: {
  eyebrow: string
  title: string
  description: string
  backTo: string
  backLabel: string
}) {
  return (
    <main className="page-container">
      <section className="route-notice">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
        <NavLink className="primary-button route-notice-link" to={backTo}>{backLabel}</NavLink>
      </section>
    </main>
  )
}

function FeaturePendingInline({ title, description }: { title: string; description: string }) {
  return <section className="feature-pending-inline" role="status"><span>LIVE DATA PENDING</span><strong>{title}</strong><p>{description}</p></section>
}

function FeaturePendingPanel({ title, description, backTo, backLabel }: {
  title: string
  description: string
  backTo: string
  backLabel: string
}) {
  return <section className="feature-pending-panel" role="status"><span className="eyebrow">WAITING FOR SCHEMA REVIEW</span><h2>{title}</h2><p>{description}</p><NavLink className="secondary-button" to={backTo}>{backLabel}</NavLink></section>
}

function ApplicationStatusPage({ accountType }: { accountType: 'vendor' | 'property agent' }) {
  return <RouteNoticePage
    eyebrow="APPLICATION STATUS"
    title={`${accountType === 'vendor' ? 'Vendor' : 'Property agent'} application`}
    description="Live application status is not available yet. Please sign in later; this page does not claim that an application was submitted or approved."
    backTo="/login"
    backLabel="Return to sign in"
  />
}

function AgentApplicationPage() {
  return <RouteNoticePage
    eyebrow="PROPERTY AGENT APPLICATION"
    title="Apply to list accommodation"
    description="Property-agent applications are not connected to the live review workflow yet. No application has been submitted."
    backTo="/help"
    backLabel="Visit help"
  />
}

function CustomerProtected({ children }: { children: ReactNode }) {
  const [sessionState, setSessionState] = useState<'checking' | 'authenticated' | 'unauthenticated' | 'unavailable'>(supabase ? 'checking' : 'unavailable')

  useEffect(() => {
    if (!supabase) return
    let active = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setSessionState(session ? 'authenticated' : 'unauthenticated')
    })
    void supabase.auth.getSession().then(({ data, error }) => {
      if (active) setSessionState(error ? 'unavailable' : data.session ? 'authenticated' : 'unauthenticated')
    }).catch(() => {
      if (active) setSessionState('unavailable')
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  if (sessionState === 'checking') return <main className="page-container"><p role="status">Checking your session…</p></main>
  if (sessionState === 'unauthenticated') return <Navigate to="/login" replace />
  if (sessionState === 'unavailable') return <RouteNoticePage eyebrow="ACCOUNT ACCESS" title="Account access is unavailable" description={supabaseConfigError ?? 'We could not verify your session. Please try signing in again.'} backTo="/login" backLabel="Go to sign in" />
  return children
}

function RoleProtected({ role, title, description, overview = false, routePath }: {
  role: 'vendor' | 'agent' | 'admin'
  title: string
  description?: string
  overview?: boolean
  routePath?: string
}) {
  const roleLabel = role === 'agent' ? 'property agent' : role
  const dashboardPath = role === 'agent' ? '/agent' : `/${role}`
  const roleLinks = protectedPageRoutes.filter((page) => page.role === role && !page.path.includes(':'))
  const resolvedRoutePath = routePath ?? dashboardPath
  const recordId = Object.values(useParams()).find(Boolean)
  const pageKind = getWorkspacePageKind(resolvedRoutePath)
  const overviewCopy = role === 'vendor'
    ? 'Manage listings, incoming orders, collections and shop details after your vendor role and records are verified.'
    : role === 'agent'
      ? 'Manage property listings, inspection requests and availability after your agent role and records are verified.'
      : 'Review users, applications, listings, orders and complaints after the administrative permission model is verified.'
  const workspaceFields = getWorkspaceFields(resolvedRoutePath)
  return <CustomerProtected><main className="page-container role-workspace"><div className="page-heading"><span className="eyebrow">{roleLabel.toUpperCase()} AREA</span><h1>{title}</h1>{overview && <p>{overviewCopy}</p>}</div><div className="role-workspace-grid"><nav className="role-workspace-nav" aria-label={`${roleLabel} navigation`}><NavLink to={dashboardPath} end>Overview</NavLink>{roleLinks.map((page) => <NavLink key={page.path} to={page.path}>{page.title}</NavLink>)}<NavLink to="/account">My customer account</NavLink></nav><div className="role-workspace-content">{overview ? <><section className="workspace-welcome"><span className="eyebrow">WORKSPACE</span><h2>{role === 'admin' ? 'Platform operations' : role === 'agent' ? 'Property operations' : 'Shop operations'}</h2><p>{overviewCopy} No example records or activity totals are shown.</p></section><section className="workspace-link-grid" aria-label={`${roleLabel} workspace pages`}>{roleLinks.slice(0, 6).map((page) => <NavLink key={page.path} to={page.path}><span>{page.title}</span><small>{page.description}</small><ChevronRight size={17} /></NavLink>)}</section><FeaturePendingInline title={`${roleLabel} records are not loaded`} description="Role assignments and row-level access rules must be verified before this workspace can display private records or accept changes." /></> : <WorkspacePageContent kind={pageKind} title={title} description={description ?? ''} recordId={recordId} fields={workspaceFields} dashboardPath={dashboardPath} />}</div></div></main></CustomerProtected>
}

type WorkspacePageKind = 'list' | 'detail' | 'form' | 'images' | 'payment' | 'profile' | 'security'

function getWorkspacePageKind(path: string): WorkspacePageKind {
  if (path.includes('payment') || path.includes('bank-account') || path.includes('collection')) return 'payment'
  if (path.endsWith('/images')) return 'images'
  if (path.endsWith('/security')) return 'security'
  if (path.endsWith('/new') || path.includes('/edit') || path.endsWith('/settings') || path.endsWith('/categories') || path.endsWith('/announcements') || path.endsWith('/featured-products')) return 'form'
  if (path.endsWith('/profile')) return 'profile'
  if (path.includes('/:')) return 'detail'
  return 'list'
}

function getWorkspaceFields(path: string) {
  if (path.includes('products')) return ['Product name', 'Category', 'Description', 'Price', 'Stock quantity', 'Discount settings', 'Product images']
  if (path.includes('properties')) return ['Property title', 'Description', 'Property type', 'Location', 'Rental price', 'Features', 'Inspection fee', 'Availability', 'Property images']
  if (path.includes('bank-account')) return ['Account holder name', 'Bank name', 'Account number']
  if (path.includes('categories')) return ['Category name', 'Description', 'Category status']
  if (path.includes('announcements')) return ['Announcement title', 'Message', 'Audience', 'Publication status']
  if (path.includes('profile')) return ['Display name', 'Contact information', 'Account details']
  return ['Name', 'Description', 'Status']
}

function WorkspacePageContent({ kind, title, description, recordId, fields, dashboardPath }: {
  kind: WorkspacePageKind
  title: string
  description: string
  recordId?: string
  fields: string[]
  dashboardPath: string
}) {
  const accessNotice = 'No private records are loaded and no changes are accepted until the relevant schema, account role and RLS policies are verified.'
  if (kind === 'form') {
    return <><section className="workspace-page-card"><span className="workspace-status-label">FORM PREVIEW · DISABLED</span><h2>{title}</h2><p>{description}</p><p className="workspace-access-note">{accessNotice}</p><div className="workspace-form-preview">{fields.map((field) => <label key={field}>{field}<input disabled aria-label={`${field} unavailable until schema review`} /></label>)}</div><button className="primary-button" type="button" disabled>Save unavailable</button></section><NavLink className="workspace-back-link" to={dashboardPath}>Back to workspace overview</NavLink></>
  }
  if (kind === 'images') {
    return <><section className="workspace-page-card"><span className="workspace-status-label">MEDIA WORKFLOW · DISABLED</span><h2>{title}</h2><p>{description}</p><p className="workspace-access-note">Image upload and storage policies must be confirmed before files can be accepted or changed.</p><div className="workspace-media-placeholder">Image management will appear here after storage access is verified.</div><button className="secondary-button" type="button" disabled>Upload unavailable</button></section><NavLink className="workspace-back-link" to={dashboardPath}>Back to workspace overview</NavLink></>
  }
  if (kind === 'payment') {
    return <><section className="workspace-page-card"><span className="workspace-status-label">PAYMENT ACTION · DISABLED</span><h2>{title}</h2><p>{description}</p><p className="workspace-access-note">Never confirm payment from a submitted reference alone. This action stays disabled until payment records and permissions are verified.</p>{recordId && <p className="workspace-record-id">Reference: {recordId}</p>}<button className="primary-button" type="button" disabled>Confirmation unavailable</button></section><NavLink className="workspace-back-link" to={dashboardPath}>Back to workspace overview</NavLink></>
  }
  if (kind === 'security') {
    return <><section className="workspace-page-card"><span className="workspace-status-label">SECURITY SETTINGS</span><h2>{title}</h2><p>{description}</p><p className="workspace-access-note">{accessNotice}</p><NavLink className="secondary-button" to="/account/change-password">Manage account password</NavLink></section><NavLink className="workspace-back-link" to={dashboardPath}>Back to workspace overview</NavLink></>
  }
  if (kind === 'detail' || kind === 'profile') {
    return <><section className="workspace-page-card"><span className="workspace-status-label">RECORD DETAILS · NOT LOADED</span><h2>{title}</h2><p>{description}</p>{recordId && <p className="workspace-record-id">Reference: {recordId}</p>}<p className="workspace-access-note">{accessNotice}</p></section><NavLink className="workspace-back-link" to={dashboardPath}>Back to workspace overview</NavLink></>
  }
  return <><section className="workspace-page-card"><span className="workspace-status-label">LIST VIEW · NOT LOADED</span><h2>{title}</h2><p>{description}</p><p className="workspace-access-note">{accessNotice}</p><div className="workspace-list-empty"><strong>No records to display</strong><span>Records will appear here after the verified data connection is available.</span></div></section><NavLink className="workspace-back-link" to={dashboardPath}>Back to workspace overview</NavLink></>
}

function CustomerFeaturePage({ title, description, routePath }: { title: string; description: string; routePath: string }) {
  const recordId = Object.values(useParams()).find(Boolean)
  return <main className="page-container role-workspace"><div className="page-heading"><span className="eyebrow">MY ACCOUNT</span><h1>{title}</h1><p>{description}</p></div><section className="customer-workspace-content"><WorkspacePageContent kind={getWorkspacePageKind(routePath)} title={title} description={description} recordId={recordId} fields={getWorkspaceFields(routePath)} dashboardPath="/account" /></section></main>
}

function CustomerDashboard() {
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    if (!supabase) return
    let active = true
    void supabase.auth.getUser().then(({ data, error: userError }) => {
      if (!active) return
      if (userError) setError(userError.message)
      else setUser(data.user)
    }).catch((userError: unknown) => {
      if (active) setError(userError instanceof Error ? userError.message : 'Could not load your account.')
    })
    return () => { active = false }
  }, [])

  async function signOut() {
    if (!supabase) {
      setError(supabaseConfigError ?? 'Sign-out is unavailable.')
      return
    }
    setLoggingOut(true)
    try {
      const { error: signOutError } = await supabase.auth.signOut()
      if (signOutError) setError(signOutError.message)
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : 'Could not sign out. Please try again.')
    } finally {
      setLoggingOut(false)
    }
  }

  const firstName = typeof user?.user_metadata?.first_name === 'string' ? user.user_metadata.first_name : ''
  const lastName = typeof user?.user_metadata?.last_name === 'string' ? user.user_metadata.last_name : ''
  const displayName = [firstName, lastName].filter(Boolean).join(' ') || user?.email || 'Customer'
  return (
    <main className="page-container account-page">
      <div className="account-heading"><div><span className="eyebrow">MY ACCOUNT</span><h1>Welcome, {displayName}</h1><p>{user?.email}</p></div><button className="sign-out-button" onClick={signOut} disabled={loggingOut}>{loggingOut ? 'Signing out…' : 'Sign out'}</button></div>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="account-grid customer-account-grid">
        <section><h2>Your account</h2><p className="muted-copy">Your authenticated profile is available. Orders, service requests, inspections, favourites and complaints will appear after the live data schema is reviewed.</p><div className="account-link-grid"><NavLink to="/account/profile"><UserRound size={18} /> My profile <ChevronRight size={16} /></NavLink><NavLink to="/orders"><ShoppingBag size={18} /> Orders <ChevronRight size={16} /></NavLink><NavLink to="/account/favourites"><Heart size={18} /> Favourites <ChevronRight size={16} /></NavLink><NavLink to="/account/service-requests"><Settings size={18} /> Service requests <ChevronRight size={16} /></NavLink><NavLink to="/account/property-inspections"><House size={18} /> Property inspections <ChevronRight size={16} /></NavLink><NavLink to="/account/complaints"><Bell size={18} /> Complaints and support <ChevronRight size={16} /></NavLink><NavLink to="/account/notifications"><Bell size={18} /> Notifications <ChevronRight size={16} /></NavLink><NavLink to="/account/security"><Settings size={18} /> Account security <ChevronRight size={16} /></NavLink></div></section>
        <FeaturePendingInline title="Transaction activity is waiting for schema review" description="No sample order counts or activity records are shown. Existing Supabase tables and access policies must be confirmed before private records are queried." />
      </div>
    </main>
  )
}

function OrdersPage() {
  return <main className="page-container"><div className="page-heading"><span className="eyebrow">ORDER HISTORY</span><h1>Your orders</h1><p>Track payment, fulfilment and collection status.</p></div><FeaturePendingPanel title="Order history is waiting for schema review" description="Orders are private records. No sample orders are displayed, and no query will run until the live schema and customer ownership policies are reviewed." backTo="/account" backLabel="Back to account" /></main>
}

function OrderDetailsPage() {
  const { orderId } = useParams()
  return <RouteNoticePage
    eyebrow="ORDER DETAILS"
    title={orderId ? `Order ${orderId}` : 'Order details'}
    description="Order details are waiting for live schema and customer ownership review. No transaction data is loaded or changed."
    backTo="/orders"
    backLabel="Back to orders"
  />
}

function CustomerProfilePage({ edit = false }: { edit?: boolean }) {
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!supabase) return
    let active = true
    void supabase.auth.getUser().then(({ data, error: userError }) => {
      if (!active) return
      if (userError) setError(userError.message)
      else setUser(data.user)
      setLoading(false)
    }).catch((userError: unknown) => {
      if (!active) return
      setError(userError instanceof Error ? userError.message : 'Could not load your profile.')
      setLoading(false)
    })
    return () => { active = false }
  }, [])

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSaved(false)
    if (!supabase) {
      setError(supabaseConfigError ?? 'Profile updates are unavailable.')
      return
    }
    const form = new FormData(event.currentTarget)
    const firstName = String(form.get('firstName') ?? '').trim()
    const lastName = String(form.get('lastName') ?? '').trim()
    const phone = String(form.get('phone') ?? '').trim()
    if (!firstName || !lastName) {
      setError('Enter both your first name and last name.')
      return
    }
    if (phone && !isValidPhoneNumber(phone)) {
      setError('Enter a phone number containing between 7 and 15 digits.')
      return
    }
    setSaving(true)
    try {
      const { data, error: updateError } = await supabase.auth.updateUser({
        data: { first_name: firstName, last_name: lastName, phone },
      })
      if (updateError) {
        setError(updateError.message)
        return
      }
      setUser(data.user)
      setSaved(true)
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Could not save your profile.')
    } finally {
      setSaving(false)
    }
  }

  const metadata = user?.user_metadata ?? {}
  const firstName = typeof metadata.first_name === 'string' ? metadata.first_name : ''
  const lastName = typeof metadata.last_name === 'string' ? metadata.last_name : ''
  const phone = typeof metadata.phone === 'string' ? metadata.phone : ''
  return <main className="page-container"><div className="page-heading"><span className="eyebrow">MY ACCOUNT</span><h1>{edit ? 'Edit profile' : 'My profile'}</h1><p>Profile details are stored with your authenticated Supabase account.</p></div>{error && <div className="form-error" role="alert">{error}</div>}{saved && <div className="form-success" role="status">Your profile was updated.</div>}{loading ? <p role="status">Loading your profile…</p> : edit ? <form className="profile-form" onSubmit={handleSave}><label>First name<input name="firstName" required defaultValue={firstName} /></label><label>Last name<input name="lastName" required defaultValue={lastName} /></label><label>Email address<input value={user?.email ?? ''} readOnly /></label><label>Phone number<input name="phone" type="tel" defaultValue={phone} /></label><button className="primary-button" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button></form> : <section className="profile-summary"><p><strong>Name</strong><span>{[firstName, lastName].filter(Boolean).join(' ') || 'Not provided'}</span></p><p><strong>Email</strong><span>{user?.email ?? 'Unavailable'}</span></p><p><strong>Phone</strong><span>{phone || 'Not provided'}</span></p><NavLink className="secondary-button" to="/account/profile/edit">Edit profile</NavLink></section>}</main>
}

function ChangePasswordPage() {
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    setError('')
    setSaved(false)
    const form = new FormData(event.currentTarget)
    const password = String(form.get('password') ?? '')
    const confirmPassword = String(form.get('confirmPassword') ?? '')
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    const passwordError = getPasswordValidationError(password)
    if (passwordError) {
      setError(passwordError)
      return
    }
    if (!supabase) {
      setError(supabaseConfigError ?? 'Password updates are unavailable.')
      return
    }
    setLoading(true)
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) {
        setError(updateError.message)
        return
      }
      setSaved(true)
      formElement.reset()
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Could not update your password.')
    } finally {
      setLoading(false)
    }
  }

  return <main className="page-container"><div className="page-heading"><span className="eyebrow">ACCOUNT SECURITY</span><h1>Change password</h1><p>Use a strong password that you do not reuse elsewhere.</p></div>{error && <div className="form-error" role="alert">{error}</div>}{saved && <div className="form-success" role="status">Your password was updated.</div>}<form className="profile-form" onSubmit={handleSubmit}><label>New password<input name="password" type="password" autoComplete="new-password" required minLength={8} /></label><label>Confirm new password<input name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} /></label><ul className="password-requirements"><li>At least 8 characters</li><li>One uppercase letter</li><li>One number</li></ul><button className="primary-button" type="submit" disabled={loading}>{loading ? 'Updating…' : 'Update password'}</button></form></main>
}

function AccountSecurityPage() {
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    if (!supabase) return
    let active = true
    void supabase.auth.getUser().then(({ data, error: userError }) => {
      if (!active) return
      if (userError) setError(userError.message)
      else setUser(data.user)
    }).catch((userError: unknown) => {
      if (active) setError(userError instanceof Error ? userError.message : 'Could not load security information.')
    })
    return () => { active = false }
  }, [])

  return <main className="page-container"><div className="page-heading"><span className="eyebrow">ACCOUNT SECURITY</span><h1>Account security</h1><p>Manage sign-in protection for your FUGA STORE account.</p></div>{error && <div className="form-error" role="alert">{error}</div>}<section className="profile-summary"><p><strong>Signed-in email</strong><span>{user?.email ?? 'Loading…'}</span></p><p><strong>Email verified</strong><span>{user?.email_confirmed_at ? 'Yes' : user ? 'Not confirmed' : 'Loading…'}</span></p><NavLink className="secondary-button" to="/account/change-password">Change password</NavLink></section><FeaturePendingInline title="Session management is unavailable" description="Other active sessions and multi-factor settings are not managed from this interface yet." /></main>
}

function VendorApplicationPage() {
  return <RouteNoticePage
    eyebrow="SELL ON FUGA STORE"
    title="Vendor application"
    description="Vendor applications are not connected to the live review workflow yet. No business or bank details have been collected or submitted."
    backTo="/help"
    backLabel="Visit help"
  />
}

function HelpPage() {
  const links = [
    { title: 'Browse products', description: 'Open the marketplace. Live listings will appear after the catalog connection is reviewed.', to: '/marketplace', label: 'Open marketplace' },
    { title: 'Request a service', description: 'Service listings and quote requests are waiting for schema review.', to: '/services', label: 'Open services' },
    { title: 'Find accommodation', description: 'Property listings and inspection requests are waiting for schema review.', to: '/accommodation', label: 'Open accommodation' },
    { title: 'Report a listing', description: 'The report submission workflow is not connected yet. No report will be submitted.', to: '/help/report-listing', label: 'View report status' },
  ]
  return <main className="page-container"><div className="page-heading"><span className="eyebrow">SUPPORT CENTRE</span><h1>How can we help?</h1><p>Find guidance for using FUGA STORE. Live support submissions are not available until the support workflow is connected.</p></div><div className="help-grid">{links.map((item) => <article key={item.title}><House size={22} /><h3>{item.title}</h3><p>{item.description}</p><NavLink to={item.to}>{item.label} <ArrowRight size={16} /></NavLink></article>)}</div><section className="faq-section"><h2>Common questions</h2><details><summary>How are product payments made?</summary><p>The agreed initial arrangement is direct transfer to the relevant vendor. Payment evidence does not itself confirm receipt; the vendor must verify funds received.</p></details><details><summary>Can I cancel an order?</summary><p>The current workflow allows cancellation before the vendor confirms payment. This does not remove any legal cancellation or refund rights.</p></details><details><summary>How are service requests paid?</summary><p>Service quotations and requests are not connected yet. The policy provided describes payment directly to a provider after the agreed service is completed.</p></details><details><summary>Are property listings verified?</summary><p>Property listings and inspection requests are not connected yet. Users should independently verify ownership and important property details before making a commitment.</p></details><NavLink className="secondary-button" to="/contact">Contact information</NavLink></section></main>
}

function ContactPage() {
  return <main className="page-container info-page"><div className="page-heading"><span className="eyebrow">CONTACT FUGA STORE</span><h1>Contact and support</h1><p>We are preparing the official support channels for the FUGA STORE launch.</p></div><FeaturePendingPanel title="Official contact details are not published yet" description="The legal operator, support email, privacy email and official WhatsApp contact are still to be confirmed. We won't collect a message or display invented contact information." backTo="/help" backLabel="Visit help" /></main>
}

function PublicInfoPage({ type }: { type: 'about' | 'terms' | 'privacy' | 'refunds' | 'collection' }) {
  const content = {
    about: {
      eyebrow: 'ABOUT FUGA STORE',
      title: 'A campus marketplace built for the community',
      copy: 'FUGA Store connects customers, approved vendors, service providers and property agents in and around Federal University Gashua.',
    },
    terms: {
      eyebrow: 'DRAFT POLICY',
      title: 'Terms and marketplace rules',
      copy: 'A readable summary of the supplied draft terms. This policy is not ready for publication until the remaining legal and operational details are confirmed.',
    },
    privacy: {
      eyebrow: 'DRAFT POLICY',
      title: 'Privacy notice',
      copy: 'A readable summary of the supplied draft privacy policy. The final operator, provider register, retention period and contact details still need confirmation.',
    },
    refunds: {
      eyebrow: 'DRAFT POLICY',
      title: 'Refund and cancellation policy',
      copy: 'A summary of the supplied customer-protection and refund draft. The operational return and refund process must be finalized before publication.',
    },
    collection: {
      eyebrow: 'DRAFT POLICY',
      title: 'Collection and delivery policy',
      copy: 'A summary of the supplied collection rules and the previously agreed delivery approach. Unresolved collection deadlines and storage procedures must be finalized before enforcement.',
    },
  }[type]

  const isDraft = type !== 'about'
  return (
    <main className="page-container info-page">
      <div className="page-heading"><span className="eyebrow">{content.eyebrow}</span><h1>{content.title}</h1><p>{content.copy}</p></div>
      {isDraft && <div className="policy-draft-notice" role="note">Draft — do not treat as final legal advice or publish as an approved policy. Operator details and unresolved policy decisions are still required.</div>}
      <section className="info-content">
        {type === 'about' && <><h2>What the platform provides</h2><p>FUGA STORE is designed to bring product listings, service requests and accommodation discovery together for the Federal University Gashua community.</p><h2>How it works</h2><p>Visitors can browse publicly. Account holders will be able to manage their own transactions, while approved vendors, property agents and administrators use role-specific work areas once the live data and permission model is confirmed.</p><h2>Built around clear records</h2><p>Orders, quotations, direct payments, collection and complaints are intended to remain separate records so users can understand what has—and has not—been confirmed.</p></>}
        {type === 'terms' && <><h2>Accurate information and responsible use</h2><p>Users must provide accurate account information and use the marketplace lawfully. Vendors and agents are responsible for accurate listings and must not misrepresent prices, availability or services.</p><h2>Direct payments</h2><p>The supplied draft describes direct bank transfer to the relevant verified vendor or provider. Submitting payment evidence does not mark a payment as received; the recipient must confirm actual receipt.</p><h2>Orders, services and properties</h2><p>Customers and providers should follow agreed order, quotation, collection and inspection arrangements. Property listing checks do not guarantee ownership or legal title; customers should conduct their own due diligence.</p><h2>Complaints and legal rights</h2><p>Users may raise complaints about non-delivery, incorrect or defective goods, service disputes or payment discrepancies. Platform processes must not remove rights provided by applicable law.</p><h2>Publication status</h2><p>The operator identity, age rules, account structure, support targets and other items in the supplied draft remain to be finalized.</p></>}
        {type === 'privacy' && <><h2>Information handled</h2><p>The supplied draft covers account, contact, order, payment-evidence, verification, service, property and complaint information needed to operate and protect the marketplace.</p><h2>Use and sharing</h2><p>Information should be used for authentication, marketplace operations, support, fraud prevention and legal obligations. Vendors, service providers or agents should receive only the information needed to fulfil their responsibilities.</p><h2>Security and access</h2><p>Customers should access only their own private records. Sensitive bank details and identity documents are not public listing information. Administrative actions and access should be appropriately restricted and recorded.</p><h2>Retention and rights</h2><p>Retention periods, the technical provider register, data-transfer safeguards and privacy contact details must be confirmed before this policy is published.</p></>}
        {type === 'refunds' && <><h2>Raise an issue promptly</h2><p>Customers may report non-delivery, a materially different or defective product, an incorrect item, or a provider's failure to fulfil an agreed obligation. Include relevant transaction details when the support workflow is available.</p><h2>Direct payment responsibility</h2><p>Where payment went directly to a vendor, that vendor is normally responsible for returning money received for the sale. FUGA STORE must not claim to have refunded money it did not receive.</p><h2>Cancellation and remedies</h2><p>The supplied draft allows ordinary cancellation before vendor payment confirmation. This interface must not remove legal return, cancellation or refund rights. The detailed product-return and refund process remains to be approved.</p></>}
        {type === 'collection' && <><h2>Collection arrangements</h2><p>Customers should choose from the options offered for the relevant vendor and follow the agreed collection date and location. A combined order may use a shared collection code; confirm receipt only after the items have been received.</p><h2>Delivery</h2><p>Under the previously agreed operating rule, vendors set and confirm any delivery fee. Collection within the campus area is free.</p><h2>Unresolved collection details</h2><p>The supplied draft proposes a three-day collection period but leaves its start point, reminders, extensions, storage responsibility and any fees unresolved. No fee, fine or forfeiture rule should be enforced until approved and properly disclosed.</p></>}
      </section>
    </main>
  )
}

function GlobalSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  return <main className="page-container"><div className="page-heading"><span className="eyebrow">SEARCH FUGA STORE</span><h1>Search marketplace</h1><p>Search products, services and accommodation.</p></div><label className="catalog-search"><Search size={18} /><input aria-label="Search terms" value={query} onChange={(event) => { const next = new URLSearchParams(searchParams); if (event.target.value) next.set('q', event.target.value); else next.delete('q'); setSearchParams(next, { replace: true }) }} placeholder="Enter a search term" /></label><FeaturePendingPanel title="Search results are waiting for live data" description="The search interface is ready, but results will not be fabricated while the catalog, services and property schema remain unverified." backTo="/" backLabel="Back to home" /></main>
}

function CategoryPage() {
  const { categorySlug } = useParams()
  return <main className="page-container"><div className="page-heading"><span className="eyebrow">PRODUCT CATEGORY</span><h1>{categorySlug ? categorySlug.replace(/-/g, ' ') : 'Category'}</h1></div><FeaturePendingPanel title="Category listings are waiting for schema review" description="Category descriptions, products, prices and availability will be loaded from the reviewed catalog schema. No sample products are shown." backTo="/marketplace" backLabel="Back to marketplace" /></main>
}

function OrderConfirmationPage() {
  return <main className="page-container"><FeaturePendingPanel title="No order confirmation is available" description="An order has not been created from this page. Checkout and order creation remain disabled until the existing order schema and permissions are reviewed." backTo="/cart" backLabel="Return to cart" /></main>
}

function NotificationDetailsPage() {
  const { notificationId } = useParams()
  return <RouteNoticePage eyebrow="NOTIFICATION" title="Notification details" description={`Notification ${notificationId ?? ''} cannot be loaded until its owner-scoped data and access rules are reviewed.`} backTo="/account/notifications" backLabel="Back to notifications" />
}

function SupportRequestDetailsPage() {
  const { supportId } = useParams()
  return <RouteNoticePage eyebrow="SUPPORT REQUEST" title="Support request details" description={`Support request ${supportId ?? ''} is not available because the support data schema and submission destination are not confirmed.`} backTo="/help" backLabel="Back to help" />
}

function PaymentStatusPage() {
  const { paymentId } = useParams()
  return <RouteNoticePage eyebrow="PAYMENT STATUS" title="Payment instructions and status" description={`Payment ${paymentId ?? ''} cannot be verified until payment-record access has been reviewed. Do not treat a submitted reference as confirmation of funds received.`} backTo="/orders" backLabel="Back to orders" />
}

function CollectionConfirmationPage() {
  const { orderId } = useParams()
  return <RouteNoticePage eyebrow="COLLECTION CONFIRMATION" title="Confirm product collection" description={`Collection for order ${orderId ?? ''} cannot be confirmed until the collection-code workflow and permissions are reviewed. No handover has been recorded.`} backTo="/orders" backLabel="Back to orders" />
}

function PendingApprovalPage() {
  return <RouteNoticePage eyebrow="APPLICATION STATUS" title="Account pending approval" description="Application status cannot be verified until the live role and application schema is reviewed. No approval is implied by this page." backTo="/help" backLabel="Visit help" />
}

function SuspendedAccountPage() {
  return <RouteNoticePage eyebrow="ACCOUNT STATUS" title="Account access restricted" description="Account status could not be verified. If you believe access should be restored, use the support information available on the help page." backTo="/help" backLabel="Visit help" />
}

function SystemStatusPage({ maintenance = false }: { maintenance?: boolean }) {
  return <main className="page-container"><div className="empty-state system-status"><span className="eyebrow">{maintenance ? 'SERVICE STATUS' : 'UNEXPECTED ERROR'}</span><h1>{maintenance ? 'Maintenance in progress' : 'We could not load this page'}</h1><p>{maintenance ? 'FUGA STORE is temporarily unavailable while maintenance is performed.' : 'Please try again. No transaction or form submission is confirmed by this message.'}</p><NavLink className="secondary-button" to="/">{maintenance ? 'Check the homepage' : 'Return home'}</NavLink></div></main>
}

function NotFoundPage() {
  const navigate = useNavigate()
  return <main className="page-container"><div className="empty-state"><House size={32} /><h3>Page not found</h3><p>The requested page does not exist.</p><button className="primary-button" onClick={() => navigate('/')}>Return home</button></div></main>
}

function BottomNav() {
  return <nav className="bottom-nav" aria-label="Mobile navigation"><NavLink to="/"><Home size={20} /><span>Home</span></NavLink><NavLink to="/marketplace"><Search size={20} /><span>Browse</span></NavLink><NavLink to="/cart"><ShoppingCart size={20} /><span>Cart</span></NavLink><NavLink to="/account"><UserRound size={20} /><span>Account</span></NavLink></nav>
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        {supabaseConfigError && <div className="backend-config-warning" role="alert">{supabaseConfigError} Public browsing remains available, but sign-in and registration are disabled until this is corrected.</div>}
        <Routes>
          {legacyRouteRedirects.map(({ path, destination }) => (
            <Route key={path} path={path} element={<Navigate to={destination} replace />} />
          ))}
          <Route element={<PageLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<GlobalSearchPage />} />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/categories/:categorySlug" element={<CategoryPage />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CustomerProtected><CheckoutPage /></CustomerProtected>} />
            <Route path="/orders/confirmation" element={<CustomerProtected><OrderConfirmationPage /></CustomerProtected>} />
            <Route path="/account" element={<CustomerProtected><CustomerDashboard /></CustomerProtected>} />
            <Route path="/orders" element={<CustomerProtected><OrdersPage /></CustomerProtected>} />
            <Route path="/orders/:orderId" element={<CustomerProtected><OrderDetailsPage /></CustomerProtected>} />
            <Route path="/orders/:orderId/collection-confirmation" element={<CustomerProtected><CollectionConfirmationPage /></CustomerProtected>} />
            <Route path="/payments/:paymentId" element={<CustomerProtected><PaymentStatusPage /></CustomerProtected>} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/services/:serviceId" element={<ServiceRequestPage />} />
            <Route path="/accommodation" element={<AccommodationPage />} />
            <Route path="/accommodation/:propertyId" element={<InspectionRequestPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/help" element={<HelpPage />} />
            <Route path="/help/report-listing" element={<RouteNoticePage eyebrow="SUPPORT" title="Report a listing" description="Listing reports are not connected to the live support workflow yet. No report has been submitted." backTo="/help" backLabel="Back to help" />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/about" element={<PublicInfoPage type="about" />} />
            <Route path="/terms" element={<PublicInfoPage type="terms" />} />
            <Route path="/privacy" element={<PublicInfoPage type="privacy" />} />
            <Route path="/refund-policy" element={<PublicInfoPage type="refunds" />} />
            <Route path="/collection-delivery-policy" element={<PublicInfoPage type="collection" />} />
            <Route path="/access-denied" element={<RouteNoticePage eyebrow="ACCESS CONTROL" title="Access denied" description="This account does not have permission to open the requested page. If you believe this is an error, contact support." backTo="/" backLabel="Return home" />} />
            <Route path="/maintenance" element={<SystemStatusPage maintenance />} />
            <Route path="/error" element={<SystemStatusPage />} />
            <Route path="/notifications/:notificationId" element={<CustomerProtected><NotificationDetailsPage /></CustomerProtected>} />
            <Route path="/support/:supportId" element={<CustomerProtected><SupportRequestDetailsPage /></CustomerProtected>} />
            <Route path="/account/pending-approval" element={<CustomerProtected><PendingApprovalPage /></CustomerProtected>} />
            <Route path="/account/suspended" element={<CustomerProtected><SuspendedAccountPage /></CustomerProtected>} />
            <Route path="/vendor" element={<RoleProtected role="vendor" title="Vendor dashboard" overview />} />
            <Route path="/vendor/apply" element={<VendorApplicationPage />} />
            <Route path="/vendor/application-status" element={<ApplicationStatusPage accountType="vendor" />} />
            <Route path="/agent" element={<RoleProtected role="agent" title="Property agent dashboard" overview />} />
            <Route path="/property-agent/apply" element={<AgentApplicationPage />} />
            <Route path="/property-agent/application-status" element={<ApplicationStatusPage accountType="property agent" />} />
            <Route path="/admin" element={<RoleProtected role="admin" title="Admin dashboard" overview />} />
            <Route path="/admin/listings" element={<RoleProtected role="admin" title="Product listings" routePath="/admin/listings" />} />
            {protectedPageRoutes.map((page) => {
              if (page.role === 'customer') {
                const element = page.path === '/account/profile'
                  ? <CustomerProfilePage />
                  : page.path === '/account/profile/edit'
                    ? <CustomerProfilePage edit />
                    : page.path === '/account/change-password'
                      ? <ChangePasswordPage />
                      : page.path === '/account/security'
                        ? <AccountSecurityPage />
                        : <CustomerFeaturePage title={page.title} description={page.description} routePath={page.path} />
                return <Route key={page.path} path={page.path} element={<CustomerProtected>{element}</CustomerProtected>} />
              }
              return <Route key={page.path} path={page.path} element={<RoleProtected role={page.role} title={page.title} description={page.description} routePath={page.path} />} />
            })}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
        <BottomNav />
      </div>
    </BrowserRouter>
  )
}
