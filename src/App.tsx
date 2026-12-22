import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { BrowserRouter, Navigate, NavLink, Outlet, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight, Bell, ChevronRight, Heart, Home, House, LayoutDashboard,
  Menu, Package, Search, Settings, ShoppingBag, ShoppingCart, Store,
  UserRound, Users, X,
} from 'lucide-react'
import { legacyRouteRedirects } from './routeConfig'
import { supabase, supabaseConfigError } from './supabaseClient'
import './App.css'

type Product = { id: number; title: string; category: string; price: number; vendor: string; image: string; badge?: string }

const products: Product[] = [
  { id: 1, title: 'Portable Bluetooth Speaker', category: 'Electronics', price: 18500, vendor: 'Nova Tech', image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=700&q=82', badge: 'Popular' },
  { id: 2, title: 'Classic Campus Backpack', category: 'Fashion', price: 12000, vendor: 'Campus Gear', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=82', badge: 'New' },
  { id: 3, title: 'Desk Study Lamp', category: 'Home', price: 9500, vendor: 'Bright Living', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=82' },
  { id: 4, title: 'Minimal Wrist Watch', category: 'Accessories', price: 22000, vendor: 'Timepiece Hub', image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=700&q=82' },
  { id: 5, title: 'Premium Wireless Mouse', category: 'Electronics', price: 7800, vendor: 'Nova Tech', image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=700&q=82' },
  { id: 6, title: 'Linen Campus Shirt', category: 'Fashion', price: 14500, vendor: 'Campus Gear', image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=700&q=82' },
]

const naira = (amount: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount)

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
        <button className="icon-button" aria-label="Search products" onClick={() => navigate('/marketplace')}><Search size={20} /></button>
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
  return <footer><div className="footer-brand"><Brand /><p>Trusted products, services and accommodation for the FUGA community.</p></div><div><h4>Marketplace</h4><NavLink to="/marketplace">Products</NavLink><NavLink to="/services">Services</NavLink><NavLink to="/accommodation">Accommodation</NavLink></div><div><h4>Account</h4><NavLink to="/login">Sign in</NavLink><NavLink to="/register">Create account</NavLink><NavLink to="/vendor/apply">Become a vendor</NavLink><NavLink to="/help">Support</NavLink></div><div><h4>Legal</h4><NavLink to="/about">About</NavLink><NavLink to="/terms">Terms</NavLink><NavLink to="/privacy">Privacy</NavLink><NavLink to="/terms">Marketplace rules</NavLink></div></footer>
}

function ProductCard({ product }: { product: Product }) {
  const navigate = useNavigate()
  return (
    <motion.article className="product-card" whileHover={{ y: -4 }} transition={{ duration: 0.18 }}>
      <button className="product-image" onClick={() => navigate(`/product/${product.id}`)}>
        {product.badge && <span className="badge">{product.badge}</span>}<img src={product.image} alt={product.title} loading="lazy" />
        <span className="favourite" aria-hidden="true"><Heart size={18} /></span>
      </button>
      <div className="product-info"><button onClick={() => navigate(`/product/${product.id}`)}><span className="category">{product.category}</span><h3>{product.title}</h3></button><div className="product-bottom"><strong>{naira(product.price)}</strong><span>{product.vendor}</span></div></div>
    </motion.article>
  )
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
        <div className="hero-copy"><motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><span className="eyebrow">FUGA COMMUNITY MARKETPLACE</span><h1>Everything you need, <em>close to campus.</em></h1><p>Discover trusted products, skilled services and accommodation from verified local providers.</p></motion.div><form className="hero-search" onSubmit={submitSearch}><Search size={20} /><input aria-label="Search marketplace" placeholder="Search products, services or accommodation" value={search} onChange={(event) => setSearch(event.target.value)} /><button type="submit">Search</button></form><div className="trust-row"><span><b>Verified</b> vendors</span><span><b>Secure</b> records</span><span><b>Local</b> support</span></div></div>
        <motion.div className="hero-visual" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.12 }}><div className="hero-image"><img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=85" alt="Students on campus" /></div><div className="floating-card"><span className="floating-icon"><ShoppingBag size={20} /></span><div><small>Community orders</small><strong>1,240+ completed</strong></div></div></motion.div>
      </section>
      <section className="category-strip">{[['Electronics', 'Electronics and accessories'], ['Fashion', 'Clothing and personal items'], ['Services', 'Printing, repairs and more'], ['Accommodation', 'Find a place near campus']].map(([title, copy], index) => <button key={title} onClick={() => navigate(title === 'Services' ? '/services' : title === 'Accommodation' ? '/accommodation' : '/marketplace')}><span>{String(index + 1).padStart(2, '0')}</span><div><strong>{title}</strong><small>{copy}</small></div><ChevronRight size={18} /></button>)}</section>
      <section className="section-block"><div className="section-heading"><div><span className="eyebrow">CURATED FOR YOU</span><h2>Popular products</h2></div><button className="text-button" onClick={() => navigate('/marketplace')}>View all <ArrowRight size={17} /></button></div><div className="product-grid">{products.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} />)}</div></section>
      <section className="service-banner"><div><span className="eyebrow">NEED A HAND?</span><h2>Book trusted local services</h2><p>Get a clear quote, agree on scope and track the request in one place.</p></div><button onClick={() => navigate('/services')}>Explore services <ArrowRight size={17} /></button></section>
    </main>
  )
}

function MarketplacePage() {
  const [category, setCategory] = useState('All')
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('q') ?? ''
  const filtered = useMemo(() => products.filter((product) => (category === 'All' || product.category === category) && `${product.title} ${product.category} ${product.vendor}`.toLowerCase().includes(search.toLowerCase())), [category, search])
  function updateSearch(value: string) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set('q', value)
    else next.delete('q')
    setSearchParams(next, { replace: true })
  }
  return <main className="page-container"><div className="page-heading"><span className="eyebrow">MARKETPLACE</span><h1>Products</h1><p>Explore useful products from verified FUGA vendors.</p></div><div className="catalog-toolbar"><label className="catalog-search"><Search size={18} /><input value={search} onChange={(event) => updateSearch(event.target.value)} placeholder="Search products" /></label><div className="filter-pills">{['All', 'Electronics', 'Fashion', 'Home', 'Accessories'].map((item) => <button className={category === item ? 'active' : ''} onClick={() => setCategory(item)} key={item}>{item}</button>)}</div></div>{filtered.length ? <div className="product-grid">{filtered.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="empty-state"><Package size={30} /><h3>No products found</h3><p>Try a different search or category.</p></div>}</main>
}

function ProductPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const product = products.find((item) => String(item.id) === id)
  if (!product) return <NotFoundPage />
  const selectedProduct = product

  function addToCart() {
    const current = JSON.parse(localStorage.getItem('fuga_cart') || '[]') as number[]
    if (!current.includes(selectedProduct.id)) {
      localStorage.setItem('fuga_cart', JSON.stringify([...current, selectedProduct.id]))
    }
    navigate('/cart')
  }
  return <main className="page-container"><button className="back-button" onClick={() => navigate('/marketplace')}>Back to marketplace</button><div className="product-detail"><div className="detail-gallery"><img src={product.image} alt={product.title} /><div className="thumbnail-row"><span /><span /><span /></div></div><div className="detail-info"><span className="eyebrow">{product.category}</span><h1>{product.title}</h1><strong className="detail-price">{naira(product.price)}</strong><p>Product details are not yet available.</p><div className="stock"><span /> In stock</div><div className="quantity-row"><label>Quantity</label><div><button type="button" disabled title="Quantity selection is not connected yet">-</button><span>1</span><button type="button" disabled title="Quantity selection is not connected yet">+</button></div></div><button className="primary-button" onClick={addToCart}><ShoppingCart size={19} /> Add to cart</button><div className="seller-card"><Store size={20} /><div><small>Sold by</small><strong>{product.vendor}</strong></div><ChevronRight size={18} /></div></div></div></main>
}

function CartPage() {
  const navigate = useNavigate()
  const cartIds = (() => {
    try {
      return JSON.parse(localStorage.getItem('fuga_cart') || '[]') as number[]
    } catch {
      return [] as number[]
    }
  })()
  const cartProducts = products.filter((product) => cartIds.includes(product.id))

  if (cartProducts.length === 0) {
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

  const subtotal = cartProducts.reduce((sum, product) => sum + product.price, 0)
  return <main className="page-container cart-page"><div className="page-heading"><span className="eyebrow">YOUR CART</span><h1>Review your order</h1></div><div className="cart-layout"><section className="cart-items">{cartProducts.map((product) => <div className="cart-item" key={product.id}><img src={product.image} alt="" /><div><span className="category">{product.category}</span><h3>{product.title}</h3><small>{product.vendor}</small></div><div className="cart-item-actions"><strong>{naira(product.price)}</strong><button className="remove-cart-item" onClick={() => { const next = cartIds.filter((id) => id !== product.id); localStorage.setItem('fuga_cart', JSON.stringify(next)); window.location.reload() }}>Remove</button></div></div>)}</section><aside className="order-summary"><h2>Order summary</h2><div><span>Subtotal</span><strong>{naira(subtotal)}</strong></div><div><span>Collection</span><strong>To be selected</strong></div><hr /><div className="total"><span>Total</span><strong>{naira(subtotal)}</strong></div><button className="primary-button" onClick={() => navigate('/checkout')}>Proceed to checkout <ArrowRight size={18} /></button></aside></div></main>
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
  const services = ['Printing', 'Laundry', 'Repairs', 'Tutoring', 'Photography', 'Tailoring']
  return <main className="page-container"><div className="page-heading"><span className="eyebrow">LOCAL EXPERTS</span><h1>Services</h1><p>Request a quote from trusted providers near campus.</p></div><div className="service-grid">{services.map((service, index) => <motion.article key={service} whileHover={{ y: -3 }} className="service-card"><span>{String(index + 1).padStart(2, '0')}</span><h3>{service}</h3><p>View available providers and request a quote.</p><NavLink to={`/services/${service.toLowerCase()}`}>Explore <ArrowRight size={16} /></NavLink></motion.article>)}</div></main>
}

function ServiceRequestPage() {
  const { serviceId } = useParams()
  if (!serviceId || !['printing', 'laundry', 'repairs', 'tutoring', 'photography', 'tailoring'].includes(serviceId)) {
    return <NotFoundPage />
  }
  const serviceName = serviceId ? serviceId.charAt(0).toUpperCase() + serviceId.slice(1) : 'Service'
  return <RouteNoticePage
    eyebrow="SERVICE REQUEST"
    title={`${serviceName} providers`}
    description="Provider listings and quote requests are not connected to live data yet. No service request has been submitted."
    backTo="/services"
    backLabel="Back to services"
  />
}

function AccommodationPage() {
  return <main className="page-container"><div className="page-heading"><span className="eyebrow">FIND A PLACE</span><h1>Accommodation</h1><p>Browse available properties and request an inspection.</p></div><div className="property-grid">{[1,2,3].map((item) => <article className="property-card" key={item}><div className="property-image"><img src={`https://images.unsplash.com/photo-${item === 1 ? '1560448204-e02f11c3d0e2' : item === 2 ? '1522708323590-d24dbb6b0267' : '1502672260266-1c1ef2d93688'}?auto=format&fit=crop&w=800&q=82`} alt="Accommodation" /><span>Available</span></div><div><h3>{item === 1 ? '2 bedroom flat' : item === 2 ? 'Self-contained apartment' : 'Furnished student room'}</h3><p>Gashua • Federal University area</p><strong>₦{item === 1 ? '480,000' : item === 2 ? '350,000' : '220,000'} / year</strong><NavLink to={`/accommodation/${item}`}>Request inspection</NavLink></div></article>)}</div></main>
}

function InspectionRequestPage() {
  const { propertyId } = useParams()
  if (!propertyId || !['1', '2', '3'].includes(propertyId)) return <NotFoundPage />
  return <RouteNoticePage
    eyebrow="PROPERTY INSPECTION"
    title={`Request an inspection${propertyId ? ` for listing ${propertyId}` : ''}`}
    description="Property listings and inspection requests are not connected to live data yet. No inspection has been requested."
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
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '')
    const password = String(form.get('password') ?? '')

    if (supabase) {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password })
      if (signInError || !data.user) {
        setError(signInError?.message ?? 'Unable to sign in. Please try again.')
        setLoading(false)
        return
      }

      const { data: roleRows, error: roleError } = await supabase
        .from('user_roles')
        .select('role,status')
        .eq('user_id', data.user.id)
        .order('created_at', { ascending: false })
        .limit(1)

      if (roleError) {
        setError('Signed in, but your account role could not be loaded. Please contact support.')
        setLoading(false)
        return
      }

      const account = roleRows?.[0] as { role: string; status: string } | undefined
      if (!account) {
        setError('Your account role is not set up yet. Please contact support.')
        setLoading(false)
        return
      }

      localStorage.setItem('fuga_demo_session', data.user.id)
      localStorage.setItem('fuga_demo_role', account.role)
      if (account.role === 'vendor' && account.status !== 'approved') navigate('/vendor/application-status')
      else if (account.role === 'agent' && account.status !== 'approved') navigate('/property-agent/application-status')
      else if (account.role === 'vendor') navigate('/vendor')
      else if (account.role === 'agent') navigate('/agent')
      else if (account.role === 'admin') navigate('/admin')
      else navigate('/account')
    } else if (supabaseConfigError) {
      setError(supabaseConfigError)
      setLoading(false)
    } else {
      setError('Sign-in is unavailable until Supabase is configured.')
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '')
    if (!supabase) {
      setError(supabaseConfigError ?? 'Password recovery becomes available after Supabase is configured.')
      return
    }

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    if (resetError) {
      setError(resetError.message)
      return
    }
    setSubmitted(true)
  }

  return <main className="auth-page"><form className="auth-card" onSubmit={handleSubmit}><Brand /><span className="eyebrow">ACCOUNT RECOVERY</span><h1>Forgot password?</h1>{submitted ? <div className="registration-success"><p>If an account exists for that address, a password reset link has been sent.</p></div> : <><p className="auth-intro">Enter your email address and we will send a secure reset link.</p>{error && <div className="form-error" role="alert">{error}</div>}<label>Email address<input name="email" type="email" required placeholder="name@example.com" /></label><button className="primary-button" type="submit">Send reset link <ArrowRight size={18} /></button></>}</form></main>
}

function ResetPasswordPage() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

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
    if (!supabase) {
      setError(supabaseConfigError ?? 'Password updates require Supabase configuration.')
      return
    }
    const { error: updateError } = await supabase.auth.updateUser({ password })
    if (updateError) {
      setError(updateError.message)
      return
    }
    setSaved(true)
  }

  return <main className="auth-page"><form className="auth-card" onSubmit={handleSubmit}><Brand /><span className="eyebrow">SECURE YOUR ACCOUNT</span><h1>Choose a new password</h1>{error && <div className="form-error" role="alert">{error}</div>}{saved ? <><p className="auth-intro">Your password has been updated.</p><button className="primary-button" type="button" onClick={() => navigate('/login')}>Return to sign in</button></> : <><label>New password<input name="password" type="password" required minLength={8} /></label><label>Confirm new password<input name="confirmPassword" type="password" required minLength={8} /></label><button className="primary-button" type="submit">Update password</button></>}</form></main>
}

function VerifyEmailPage() {
  const [message, setMessage] = useState('Checking your verification link…')
  const navigate = useNavigate()
  useEffect(() => {
    const client = supabase
    if (!client) {
      setMessage(supabaseConfigError ?? 'Email verification will work after Supabase is configured.')
      return
    }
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
  const [error, setError] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const form = new FormData(event.currentTarget)
    const passwordValue = String(form.get('password') ?? '')
    const confirmPasswordValue = String(form.get('confirmPassword') ?? '')

    if (passwordValue !== confirmPasswordValue) {
      setError('Passwords do not match.')
      return
    }

    const email = String(form.get('email') ?? '')
    const firstName = String(form.get('firstName') ?? '')
    const lastName = String(form.get('lastName') ?? '')
    const phone = `${String(form.get('countryCode') ?? '+234')} ${String(form.get('phone') ?? '')}`.trim()

    if (supabase) {
      const { error: signUpError } = await supabase.auth.signUp({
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
    } else {
      setError(supabaseConfigError ?? 'Account creation is unavailable until Supabase is configured.')
      return
    }

    setSubmitted(true)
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
            <h2>{supabase ? 'Verify your email address' : 'Customer account ready'}</h2>
            <p>{supabase ? 'We sent a verification link to your email. Verify your address before signing in.' : 'Your registration was validated in demo mode. Configure Supabase to create a live account.'}</p>
            <button className="primary-button" onClick={() => navigate('/login')}>Continue to sign in <ArrowRight size={18} /></button>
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
              <span className="password-field"><input name="password" type={showPassword ? 'text' : 'password'} required minLength={8} placeholder="Create a strong password" value={password} onChange={(event) => setPassword(event.target.value)} /><button type="button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Hide' : 'Show'}</button></span>
            </label>
            <ul className="password-requirements" aria-label="Password requirements">
              <li className={password.length >= 8 ? 'met' : ''}>At least 8 characters</li><li className={/[A-Z]/.test(password) ? 'met' : ''}>One uppercase letter</li><li className={/[0-9]/.test(password) ? 'met' : ''}>One number</li>
            </ul>
            <label>Confirm password
              <span className="password-field"><input name="confirmPassword" type={showPassword ? 'text' : 'password'} required minLength={8} placeholder="Repeat your password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></span>
            </label>
            {confirmPassword && <p className={password === confirmPassword ? 'match-message' : 'mismatch-message'}>{password === confirmPassword ? 'Passwords match.' : 'Passwords do not match yet.'}</p>}
            <label className="terms-check">
              <input name="terms" type="checkbox" required />
              <span>I agree to the <NavLink to="/terms">Terms and Conditions</NavLink>. I have read the <NavLink to="/privacy">Privacy Policy</NavLink>.</span>
            </label>
            <button className="primary-button" type="submit">Create account <ArrowRight size={18} /></button>
            <p>Already have an account? <button type="button" className="inline-link" onClick={() => navigate('/login')}>Sign in</button></p>
            <p>Want to sell on FUGA STORE? <button type="button" className="inline-link" onClick={() => navigate('/vendor/apply')}>Apply as a vendor</button></p>
          </form>
        )}
      </div>
    </main>
  )
}

function VendorPage() {
  return <main className="dashboard-page"><aside className="side-nav"><Brand compact /><NavLink to="/vendor" end className={({ isActive }) => isActive ? 'active' : ''}><LayoutDashboard size={18} /> Overview</NavLink><NavLink to="/vendor/products" className={({ isActive }) => isActive ? 'active' : ''}><Package size={18} /> Products</NavLink><NavLink to="/vendor/orders" className={({ isActive }) => isActive ? 'active' : ''}><ShoppingBag size={18} /> Orders</NavLink><NavLink to="/vendor/settings" className={({ isActive }) => isActive ? 'active' : ''}><Settings size={18} /> Settings</NavLink></aside><section className="dashboard-content"><div className="dashboard-heading"><div><span className="eyebrow">VENDOR PORTAL</span><h1>Dashboard</h1></div><NavLink className="notification" to="/vendor/notifications" aria-label="Notifications"><Bell size={19} /></NavLink></div><div className="stats-grid"><div><small>Active listings</small><strong>24</strong><span>3 added this month</span></div><div><small>New orders</small><strong>12</strong><span>5 awaiting review</span></div><div><small>Pending requests</small><strong>8</strong><span>All within deadline</span></div><div><small>Payment review</small><strong>4</strong><span>Needs your attention</span></div></div><div className="dashboard-grid"><section><h3>Recent orders</h3>{[1,2,3].map((item) => <div className="dashboard-row" key={item}><div><strong>FS-{2400 + item}</strong><small>2 items • ₦18,500</small></div><span>Payment review</span></div>)}</section><section><h3>Quick actions</h3><NavLink className="dashboard-action" to="/vendor/products"><Package size={18} /> Add a product</NavLink><NavLink className="dashboard-action" to="/vendor/orders"><ShoppingBag size={18} /> Manage orders</NavLink><NavLink className="dashboard-action" to="/vendor/settings"><Store size={18} /> Update shop profile</NavLink></section></div></section></main>
}

function AdminPage() {
  const navigate = useNavigate()
  return <main className="dashboard-page"><aside className="side-nav"><Brand compact /><NavLink to="/admin" end className={({ isActive }) => isActive ? 'active' : ''}><LayoutDashboard size={18} /> Overview</NavLink><NavLink to="/admin/vendors" className={({ isActive }) => isActive ? 'active' : ''}><Users size={18} /> Vendors</NavLink><NavLink to="/admin/listings" className={({ isActive }) => isActive ? 'active' : ''}><Package size={18} /> Listings</NavLink><NavLink to="/admin/orders" className={({ isActive }) => isActive ? 'active' : ''}><ShoppingBag size={18} /> Orders</NavLink><NavLink to="/admin/complaints" className={({ isActive }) => isActive ? 'active' : ''}><Bell size={18} /> Complaints</NavLink></aside><section className="dashboard-content"><div className="dashboard-heading"><div><span className="eyebrow">ADMINISTRATION</span><h1>Platform overview</h1></div><NavLink className="notification" to="/admin/notifications" aria-label="Notifications"><Bell size={19} /></NavLink></div><div className="stats-grid"><div><small>Pending vendors</small><strong>7</strong><span>Review required</span></div><div><small>Open complaints</small><strong>5</strong><span>2 high priority</span></div><div><small>Active listings</small><strong>186</strong><span>Across 42 vendors</span></div><div><small>Today's orders</small><strong>32</strong><span>₦284,500 value</span></div></div><div className="dashboard-grid"><section><h3>Review queue</h3>{['Horizon Supplies', 'Campus Print House', 'Gashua Home Store'].map((name) => <div className="dashboard-row" key={name}><div><strong>{name}</strong><small>Vendor application</small></div><button onClick={() => navigate('/admin/vendors')}>Review</button></div>)}</section><section><h3>Platform activity</h3>{['Listing hidden', 'Payment confirmed', 'Complaint resolved'].map((activity) => <div className="activity-row" key={activity}><span /><div><strong>{activity}</strong><small>Today, 10:42 AM</small></div></div>)}</section></div></section></main>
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

function DashboardSectionPage({ title, role, dashboardPath }: {
  title: string
  role: string
  dashboardPath: string
}) {
  return <RouteNoticePage
    eyebrow={role}
    title={title}
    description="This route is available, but this section is not connected to live data yet. No account data was changed."
    backTo={dashboardPath}
    backLabel={`Back to ${role.toLowerCase()}`}
  />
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
  const session = localStorage.getItem('fuga_demo_session')
  return session ? children : <Navigate to="/login" replace />
}

function RoleProtected({ role, children }: { role: 'vendor' | 'agent' | 'admin'; children: ReactNode }) {
  const sessionRole = localStorage.getItem('fuga_demo_role')
  if (!localStorage.getItem('fuga_demo_session')) return <Navigate to="/login" replace />
  return sessionRole === role ? children : <Navigate to="/account" replace />
}

function CustomerDashboard() {
  const navigate = useNavigate()
  return (
    <main className="page-container account-page">
      <div className="account-heading"><div><span className="eyebrow">MY ACCOUNT</span><h1>Welcome back</h1></div><button className="sign-out-button" onClick={() => { localStorage.removeItem('fuga_demo_session'); localStorage.removeItem('fuga_demo_role'); navigate('/') }}>Sign out</button></div>
      <div className="account-summary">
        <div><small>Active orders</small><strong>3</strong></div>
        <div><small>Service requests</small><strong>2</strong></div>
        <div><small>Saved items</small><strong>5</strong></div>
        <div><small>Open complaints</small><strong>1</strong></div>
      </div>
      <div className="account-grid">
        <section><h2>Recent activity</h2><div className="account-row"><ShoppingBag size={20} /><div><strong>Payment evidence submitted</strong><small>Order FS-2402 • Today</small></div><ChevronRight size={18} /></div><div className="account-row"><House size={20} /><div><strong>Inspection awaiting confirmation</strong><small>Gashua accommodation • Yesterday</small></div><ChevronRight size={18} /></div><div className="account-row"><Package size={20} /><div><strong>Service quotation received</strong><small>Printing service • 2 days ago</small></div><ChevronRight size={18} /></div></section>
        <section><h2>Quick actions</h2><button onClick={() => navigate('/orders')}>View orders</button><button onClick={() => navigate('/marketplace')}>Browse products</button><button onClick={() => navigate('/services')}>Request a service</button><button onClick={() => navigate('/accommodation')}>Find accommodation</button><button onClick={() => navigate('/help')}>Get support</button></section>
      </div>
    </main>
  )
}

function OrdersPage() {
  return (
    <main className="page-container">
      <div className="page-heading"><span className="eyebrow">ORDER HISTORY</span><h1>Your orders</h1><p>Track payment, fulfilment and collection status.</p></div>
      <div className="orders-list">
        {[['FS-2402','Payment review','₦18,500','2 items'],['FS-2398','Ready for collection','₦12,000','1 item'],['FS-2381','Completed','₦30,500','3 items']].map(([id,status,total,items]) => <article className="order-row" key={id}><div><strong>{id}</strong><small>{items}</small></div><div><strong>{total}</strong><small>{status}</small></div><NavLink to={`/orders/${id}`}>View details <ChevronRight size={16} /></NavLink></article>)}
      </div>
    </main>
  )
}

function OrderDetailsPage() {
  const { orderId } = useParams()
  return <RouteNoticePage
    eyebrow="ORDER DETAILS"
    title={orderId ? `Order ${orderId}` : 'Order details'}
    description="Live order details are not connected yet. No transaction data is displayed on this page."
    backTo="/orders"
    backLabel="Back to orders"
  />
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

function AgentDashboard() {
  const navigate = useNavigate()
  return <main className="dashboard-page"><aside className="side-nav"><Brand compact /><NavLink to="/agent" end className={({ isActive }) => isActive ? 'active' : ''}><LayoutDashboard size={18} /> Overview</NavLink><NavLink to="/agent/properties" className={({ isActive }) => isActive ? 'active' : ''}><House size={18} /> Properties</NavLink><NavLink to="/agent/inspections" className={({ isActive }) => isActive ? 'active' : ''}><LayoutDashboard size={18} /> Inspections</NavLink><NavLink to="/agent/notices" className={({ isActive }) => isActive ? 'active' : ''}><Bell size={18} /> Notices</NavLink><NavLink to="/agent/settings" className={({ isActive }) => isActive ? 'active' : ''}><Settings size={18} /> Settings</NavLink></aside><section className="dashboard-content"><div className="dashboard-heading"><div><span className="eyebrow">PROPERTY AGENT</span><h1>Agent dashboard</h1></div><NavLink className="notification" to="/agent/notifications" aria-label="Notifications"><Bell size={19} /></NavLink></div><div className="stats-grid"><div><small>Active properties</small><strong>12</strong><span>4 available</span></div><div><small>Inspection requests</small><strong>6</strong><span>2 awaiting response</span></div><div><small>Confirmed visits</small><strong>4</strong><span>This week</span></div><div><small>Inspection fees</small><strong>₦18,000</strong><span>Direct agent payment</span></div></div><div className="dashboard-grid"><section><h3>Upcoming inspections</h3>{['Gashua Central Flat','Campus View Apartment','Student Lodge'].map((name) => <div className="dashboard-row" key={name}><div><strong>{name}</strong><small>Friday • 10:30 AM</small></div><button onClick={() => navigate('/agent/inspections')}>Manage</button></div>)}</section><section><h3>Property actions</h3><NavLink className="dashboard-action" to="/agent/properties"><House size={18} /> Add property</NavLink><NavLink className="dashboard-action" to="/agent/properties"><LayoutDashboard size={18} /> Manage listings</NavLink><NavLink className="dashboard-action" to="/agent/inspections"><Bell size={18} /> View requests</NavLink></section></div></section></main>
}

function HelpPage() {
  const links = [
    { title: 'Place an order', description: 'Browse products currently listed in the marketplace.', to: '/marketplace', label: 'Browse products' },
    { title: 'Become a vendor', description: 'Read about the vendor application process.', to: '/vendor/apply', label: 'Vendor application' },
    { title: 'Request a service', description: 'Explore available service categories.', to: '/services', label: 'Explore services' },
    { title: 'Report a listing', description: 'Reporting tools are not connected to live support yet.', to: '/help/report-listing', label: 'Reporting information' },
  ]
  return <main className="page-container"><div className="page-heading"><span className="eyebrow">SUPPORT CENTRE</span><h1>How can we help?</h1></div><div className="help-grid">{links.map((item) => <article key={item.title}><House size={22} /><h3>{item.title}</h3><p>{item.description}</p><NavLink to={item.to}>{item.label} <ArrowRight size={16} /></NavLink></article>)}</div></main>
}

function PublicInfoPage({ type }: { type: 'about' | 'terms' | 'privacy' }) {
  const content = {
    about: {
      eyebrow: 'ABOUT FUGA STORE',
      title: 'A local marketplace built for the community',
      copy: 'FUGA Store connects customers, approved vendors, service providers and property agents in and around Federal University Gashua.',
    },
    terms: {
      eyebrow: 'LEGAL INFORMATION',
      title: 'Terms and marketplace rules',
      copy: 'These working terms describe responsible use of FUGA Store, direct vendor payments, listing accuracy, complaints and account restrictions.',
    },
    privacy: {
      eyebrow: 'LEGAL INFORMATION',
      title: 'Privacy notice',
      copy: 'FUGA Store collects only account, transaction and support information needed to operate the platform, protect users and handle complaints.',
    },
  }[type]

  return (
    <main className="page-container info-page">
      <div className="page-heading"><span className="eyebrow">{content.eyebrow}</span><h1>{content.title}</h1><p>{content.copy}</p></div>
      <section className="info-content">
        {type === 'about' && <><h2>What the platform provides</h2><p>Browse products, request services and accommodation inspections, while keeping order, payment, quotation and collection records separate and traceable.</p><h2>Who can use FUGA Store</h2><p>Anyone may browse publicly. Customers create accounts for transactions, approved vendors manage listings and orders, property agents manage inspections, and administrators oversee operations.</p></>}
        {type === 'terms' && <><h2>User responsibilities</h2><p>Users must provide accurate information and use the platform lawfully. Vendors and agents remain responsible for the accuracy and legality of their listings.</p><h2>Payments and refunds</h2><p>Payments are made directly between customers and providers. FUGA Store does not initially hold or settle customer funds and does not promise platform-funded refunds.</p><h2>Fair enforcement</h2><p>Administrative decisions require a reason and may include listing moderation, account restriction or suspension after a documented review.</p></>}
        {type === 'privacy' && <><h2>Data minimisation</h2><p>Customer and vendor profiles contain only information needed for account operation, verification and fulfilment.</p><h2>Privacy controls</h2><p>Customers and vendors should access only their own records. Sensitive bank details and payment evidence are restricted and administrative access is audited.</p><h2>Retention and rights</h2><p>Data retention and deletion rules remain subject to approved operating periods and applicable Nigerian data protection requirements.</p></>}
      </section>
    </main>
  )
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
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CustomerProtected><CheckoutPage /></CustomerProtected>} />
            <Route path="/account" element={<CustomerProtected><CustomerDashboard /></CustomerProtected>} />
            <Route path="/orders" element={<CustomerProtected><OrdersPage /></CustomerProtected>} />
            <Route path="/orders/:orderId" element={<CustomerProtected><OrderDetailsPage /></CustomerProtected>} />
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
            <Route path="/about" element={<PublicInfoPage type="about" />} />
            <Route path="/terms" element={<PublicInfoPage type="terms" />} />
            <Route path="/privacy" element={<PublicInfoPage type="privacy" />} />
            <Route path="/vendor" element={<RoleProtected role="vendor"><VendorPage /></RoleProtected>} />
            <Route path="/vendor/apply" element={<VendorApplicationPage />} />
            <Route path="/vendor/application-status" element={<ApplicationStatusPage accountType="vendor" />} />
            <Route path="/vendor/products" element={<RoleProtected role="vendor"><DashboardSectionPage role="Vendor dashboard" title="Products" dashboardPath="/vendor" /></RoleProtected>} />
            <Route path="/vendor/orders" element={<RoleProtected role="vendor"><DashboardSectionPage role="Vendor dashboard" title="Orders" dashboardPath="/vendor" /></RoleProtected>} />
            <Route path="/vendor/settings" element={<RoleProtected role="vendor"><DashboardSectionPage role="Vendor dashboard" title="Shop settings" dashboardPath="/vendor" /></RoleProtected>} />
            <Route path="/vendor/notifications" element={<RoleProtected role="vendor"><DashboardSectionPage role="Vendor dashboard" title="Notifications" dashboardPath="/vendor" /></RoleProtected>} />
            <Route path="/agent" element={<RoleProtected role="agent"><AgentDashboard /></RoleProtected>} />
            <Route path="/agent/properties" element={<RoleProtected role="agent"><DashboardSectionPage role="Property agent dashboard" title="Properties" dashboardPath="/agent" /></RoleProtected>} />
            <Route path="/agent/inspections" element={<RoleProtected role="agent"><DashboardSectionPage role="Property agent dashboard" title="Inspections" dashboardPath="/agent" /></RoleProtected>} />
            <Route path="/agent/notices" element={<RoleProtected role="agent"><DashboardSectionPage role="Property agent dashboard" title="Notices" dashboardPath="/agent" /></RoleProtected>} />
            <Route path="/agent/settings" element={<RoleProtected role="agent"><DashboardSectionPage role="Property agent dashboard" title="Settings" dashboardPath="/agent" /></RoleProtected>} />
            <Route path="/agent/notifications" element={<RoleProtected role="agent"><DashboardSectionPage role="Property agent dashboard" title="Notifications" dashboardPath="/agent" /></RoleProtected>} />
            <Route path="/property-agent/apply" element={<AgentApplicationPage />} />
            <Route path="/property-agent/application-status" element={<ApplicationStatusPage accountType="property agent" />} />
            <Route path="/admin" element={<RoleProtected role="admin"><AdminPage /></RoleProtected>} />
            <Route path="/admin/vendors" element={<RoleProtected role="admin"><DashboardSectionPage role="Admin dashboard" title="Vendor review" dashboardPath="/admin" /></RoleProtected>} />
            <Route path="/admin/listings" element={<RoleProtected role="admin"><DashboardSectionPage role="Admin dashboard" title="Listings" dashboardPath="/admin" /></RoleProtected>} />
            <Route path="/admin/orders" element={<RoleProtected role="admin"><DashboardSectionPage role="admin dashboard" title="Orders" dashboardPath="/admin" /></RoleProtected>} />
            <Route path="/admin/complaints" element={<RoleProtected role="admin"><DashboardSectionPage role="Admin dashboard" title="Complaints" dashboardPath="/admin" /></RoleProtected>} />
            <Route path="/admin/notifications" element={<RoleProtected role="admin"><DashboardSectionPage role="Admin dashboard" title="Notifications" dashboardPath="/admin" /></RoleProtected>} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
        <BottomNav />
      </div>
    </BrowserRouter>
  )
}
