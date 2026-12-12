import React, { createContext, useContext, useState, useEffect } from 'react'
import { products as initialProducts, type Product as BaseProduct } from '../data/products'

// ─── Gallery Item type ───────────────────────────────────────────────────────
export interface GalleryItem {
  id: string
  title: string
  subtitle?: string
  type: 'image' | 'video'
  src: string
  poster?: string    // optional thumbnail for video cards
}

// Default gallery items (matches the static list in GalleryShowcase.tsx)
export const DEFAULT_GALLERY_ITEMS: GalleryItem[] = [
  { id: 'gallery-night-glow',       title: 'Midnight Solitude',      subtitle: 'Ambient Illumination', type: 'image', src: '/images/20240913_211304-hero.jpg' },
  { id: 'gallery-artisan-carving',  title: 'Artisan Carving',        subtitle: 'Studio Process',       type: 'image', src: '/images/20240520_161231-featured-1.jpg' },
  { id: 'gallery-exhibition-space', title: 'Exhibition Space',        subtitle: 'Arusha Showcase',      type: 'image', src: '/images/IMG-20250601-WA0002-exhibition-1.jpg' },
  { id: 'gallery-studio-film-1',    title: 'Artisan at Work',        subtitle: 'Studio Film',          type: 'video', src: '/Artisan glow studio showcase.mp4', poster: '/images/20240913_211304-hero.jpg' },
  { id: 'gallery-celestial-radiance', title: 'Celestial Radiance',   subtitle: 'Pendant Form',         type: 'image', src: '/images/20240614_140014-featured-3-.jpg' },
  { id: 'gallery-installation',     title: 'Gallery Installation',   subtitle: 'Curated Collection',   type: 'image', src: '/images/20240525_105359-exhibition-2-.jpg' },
  { id: 'gallery-workbench',        title: 'The Workbench',          subtitle: 'Handcraft Tools',      type: 'image', src: '/images/20241018_094717-reach-1-.jpg' },
  { id: 'gallery-botanical-sculpting', title: 'Botanical Sculpting', subtitle: 'Organic Contours',     type: 'image', src: '/images/20240804_155809-featured-4-.jpg' },
  { id: 'gallery-curated-showcase', title: 'Curated Showcase',       subtitle: 'Exhibition View',      type: 'image', src: '/images/20240525_105410-exhibition-3-.jpg' },
  { id: 'gallery-crystal-refraction', title: 'Crystal Refraction',   subtitle: 'Beadwork Detail',      type: 'image', src: '/images/IMG-20250401-WA0006-feature-replace1.jpg' },
  { id: 'gallery-studio-film-2',    title: 'Glow Studio Showcase',   subtitle: 'Behind the Craft',     type: 'video', src: '/Artisan glow studio showcase.mp4', poster: '/images/20240804_155809-featured-4-.jpg' },
  { id: 'gallery-perforation',      title: 'Hand Perforation',       subtitle: 'Precision Pattern',    type: 'image', src: '/images/20240913_145501-reach-2-.jpg' },
  { id: 'gallery-savanna-terrain-1', title: 'Savanna Expedition',    subtitle: 'Natural Landscape',    type: 'image', src: '/images/terrain-1.jpeg' },
  { id: 'gallery-savanna-terrain-2', title: 'Arusha Terrain',        subtitle: 'Studio Inspiration',   type: 'image', src: '/images/terrain-2.jpeg' },
  { id: 'gallery-savanna-terrain-3', title: 'Artisan Heritage',      subtitle: 'Field Exploration',    type: 'image', src: '/images/terrain-3.jpeg' },
  { id: 'gallery-savanna-terrain-4', title: 'Organic Elements',      subtitle: 'Natural Flora',        type: 'image', src: '/images/terrain-4.jpeg' },
  { id: 'gallery-coral-reef',       title: 'Coral Luminescence',     subtitle: 'Organic Reef Form',    type: 'image', src: '/images/coral-1.jpg' },
  { id: 'gallery-studio-film-3',    title: 'Calabash Illuminated',   subtitle: 'Live Studio',          type: 'video', src: '/Artisan glow studio showcase.mp4', poster: '/images/IMG-20250401-WA0006-feature-replace1.jpg' },
  { id: 'gallery-hanging-three-family', title: 'Cascading Triplets', subtitle: 'Suspended Cluster',    type: 'image', src: '/images/3-way-hanging-familiy-1.jpg' },
]

const STORAGE_KEY_GALLERY = 'gourd_shades_gallery_v1'

export const DEFAULT_COMMUNITY_OUTREACH_IMAGES: string[] = [
  '/images/20241018_094717-reach-1-.jpg',
  '/images/20240913_145501-reach-2-.jpg',
  '/images/20240906_130827-reach-3-.jpg',
  '/images/20240828_101915-reach-4.jpg',
  '/images/20240913_142936-reach-5-.jpg',
]

export const DEFAULT_COMMUNITY_EXHIBITION_IMAGES: string[] = [
  '/images/IMG-20250601-WA0002-exhibition-1.jpg',
  '/images/20240525_105359-exhibition-2-.jpg',
  '/images/20240525_105410-exhibition-3-.jpg',
  '/images/IMG-20250601-WA0008-exhibition-4.jpg',
  '/images/IMG-20250601-WA0006-exhibition-5.jpg',
]

const STORAGE_KEY_COMMUNITY = 'gourd_shades_community_v1'
const STORAGE_KEY_CURRENCY = 'gourd_shades_currency_v1'

export type CurrencyCode = 'USD' | 'TZS' | 'EUR' | 'GBP' | 'KES' | 'CAD' | 'AUD'

export interface CurrencyOption {
  code: CurrencyCode;
  symbol: string;
  label: string;
  shortLabel: string;
  rate: number; // Approximate conversion from 1 USD
  roundTo: number;
}

export const CURRENCY_OPTIONS: CurrencyOption[] = [
  { code: 'USD', symbol: '$', label: 'US Dollar', shortLabel: 'USD $', rate: 1, roundTo: 1 },
  { code: 'TZS', symbol: 'TSh ', label: 'Tanzanian Shilling', shortLabel: 'TZS', rate: 2600, roundTo: 1000 },
  { code: 'EUR', symbol: '€', label: 'Euro', shortLabel: 'EUR €', rate: 0.92, roundTo: 1 },
  { code: 'GBP', symbol: '£', label: 'British Pound', shortLabel: 'GBP £', rate: 0.79, roundTo: 1 },
  { code: 'KES', symbol: 'KSh ', label: 'Kenyan Shilling', shortLabel: 'KES', rate: 129, roundTo: 100 },
  { code: 'CAD', symbol: 'CA$', label: 'Canadian Dollar', shortLabel: 'CAD $', rate: 1.39, roundTo: 1 },
  { code: 'AUD', symbol: 'A$', label: 'Australian Dollar', shortLabel: 'AUD $', rate: 1.54, roundTo: 1 },
]

function detectDefaultCurrency(): CurrencyCode {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
    if (tz.includes('Dar_es_Salaam')) return 'TZS'
    if (tz.includes('Nairobi')) return 'KES'
    if (tz.includes('London')) return 'GBP'
    if (tz.startsWith('Europe/')) return 'EUR'
    if (tz.includes('Toronto') || tz.includes('Vancouver') || tz.includes('Edmonton') || tz.includes('Montreal')) return 'CAD'
    if (tz.startsWith('Australia/')) return 'AUD'
  } catch {
    // Fallback to USD
  }
  return 'USD'
}

export interface Product extends BaseProduct {
  availabilityStatus?: 'available' | 'sold' | 'rare';
  availabilityNote?: string;
  isNewEntry?: boolean;
  deliveryGuarantee?: string[];
}

export interface AnnouncementNote {
  id: string;
  text: string;
  bgColor?: string;
  textColor?: string;
  link?: string;
  linkText?: string;
  isActive: boolean;
}

export interface AnnouncementSettings {
  enabled: boolean;
  theme: string;
  bgColor?: string;
  textColor?: string;
  rotationSpeedSeconds: number;
  notes: AnnouncementNote[];
}

export const DEFAULT_ANNOUNCEMENT_SETTINGS: AnnouncementSettings = {
  enabled: true,
  theme: 'cream',
  bgColor: '#f7f5ef',
  textColor: '#242521',
  rotationSpeedSeconds: 5,
  notes: [
    {
      id: 'note-1',
      text: 'Free, tracked shipping over $49',
      bgColor: '#f7f5ef',
      textColor: '#242521',
      isActive: true,
    },
    {
      id: 'note-2',
      text: 'New In: Savanna Twilight Capsule now live • Inaugural collector run',
      bgColor: '#dc3331',
      textColor: '#ffffff',
      isActive: true,
    },
    {
      id: 'note-3',
      text: 'Upcoming Studio Event: Live artisan gourd carving sessions in Arusha',
      bgColor: '#394234',
      textColor: '#f5f4ee',
      isActive: true,
    },
  ],
}

export const DEFAULT_DELIVERY_GUARANTEE: string[] = [
  '3-month comprehensive warranty on all electrical fixtures and wiring',
  'Handcrafted to order from cured organic Tanzanian calabash',
  'Secure export-grade packaging with shock absorption',
  'Studio location: Arusha, Tanzania',
  'Shape availability confirmed directly before crafting begins',
]

export interface StudioSettings {
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  announcement: string;
  guaranteeNote: string;
  defaultDeliveryGuarantee?: string[];
}

const DEFAULT_SETTINGS: StudioSettings = {
  phone: '+255 768 000 000',
  whatsapp: '+255 768 000 000',
  email: 'isaacmunis@gourdshades.com',
  address: 'Arusha Studio, Tanzania',
  announcement: 'Handcrafted one-of-a-kind calabash luminaires. Worldwide shipping available.',
  guaranteeNote: '3-Month Electrical Studio Guarantee on all custom wiring & fittings.',
  defaultDeliveryGuarantee: DEFAULT_DELIVERY_GUARANTEE,
}

interface ProductContextType {
  products: Product[];
  studioSettings: StudioSettings;
  announcementSettings: AnnouncementSettings;
  isAuthenticated: boolean;
  adminEmail: string;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  addProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  resetToDefaults: () => void;
  updateStudioSettings: (updates: Partial<StudioSettings>) => void;
  updateAnnouncementSettings: (updates: Partial<AnnouncementSettings>) => void;
  addAnnouncementNote: (note: Omit<AnnouncementNote, 'id'>) => void;
  updateAnnouncementNote: (id: string, updates: Partial<AnnouncementNote>) => void;
  deleteAnnouncementNote: (id: string) => void;
  login: (email: string, pass: string) => boolean;
  logout: () => void;
  changePassword: (newPass: string) => boolean;
  exportProductsJson: () => string;
  importProductsJson: (jsonStr: string) => boolean;
  wishlist: string[];
  wishlistCount: number;
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (productId: string) => void;
  addToWishlist: (productId: string) => void;
  removeFromWishlist: (productId: string) => void;
  clearWishlist: () => void;
  isWishlistOpen: boolean;
  openWishlist: () => void;
  closeWishlist: () => void;
  // Gallery management
  galleryItems: GalleryItem[];
  addGalleryItem: (item: Omit<GalleryItem, 'id'>) => void;
  updateGalleryItem: (id: string, updates: Partial<GalleryItem>) => void;
  deleteGalleryItem: (id: string) => void;
  reorderGalleryItems: (items: GalleryItem[]) => void;
  resetGalleryToDefaults: () => void;
  // Community & Outreach images management
  communityOutreachImages: string[];
  communityExhibitionImages: string[];
  addCommunityImage: (section: 'outreach' | 'exhibition', src: string) => void;
  removeCommunityImage: (section: 'outreach' | 'exhibition', index: number) => void;
  resetCommunityImages: () => void;
  // Currency switcher
  currency: CurrencyCode;
  currencyOption: CurrencyOption;
  setCurrency: (code: CurrencyCode) => void;
  formatPrice: (usdPriceStr: string) => string;
}

const STORAGE_KEY_PRODUCTS = 'gourd_shades_products_v1'
const STORAGE_KEY_SETTINGS = 'gourd_shades_settings_v1'
const STORAGE_KEY_ANNOUNCEMENTS = 'gourd_shades_announcements_v1'
const STORAGE_KEY_AUTH = 'gourd_shades_admin_session_v1'
const STORAGE_KEY_CREDS = 'gourd_shades_admin_creds_v1'
const STORAGE_KEY_WISHLIST = 'gourd_shades_wishlist_v1'

const DEFAULT_CREDS = {
  email: 'admin@gourdshades.com',
  password: 'arusha-studio-2026'
}

const ProductContext = createContext<ProductContextType | undefined>(undefined)

export const ProductProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PRODUCTS)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed
        }
      }
    } catch (e) {
      console.warn('Failed to load products from localStorage:', e)
    }
    return initialProducts as Product[]
  })

  const [studioSettings, setStudioSettings] = useState<StudioSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SETTINGS)
      if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) }
    } catch (e) {
      console.warn('Failed to load settings from localStorage:', e)
    }
    return DEFAULT_SETTINGS
  })

  const [announcementSettings, setAnnouncementSettings] = useState<AnnouncementSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ANNOUNCEMENTS)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed && Array.isArray(parsed.notes)) {
          parsed.notes = parsed.notes.map((n: any) => {
            const { link, linkText, badge, ...rest } = n
            return rest
          })
        }
        return { ...DEFAULT_ANNOUNCEMENT_SETTINGS, ...parsed }
      }
    } catch (e) {
      console.warn('Failed to load announcements from localStorage:', e)
    }
    return DEFAULT_ANNOUNCEMENT_SETTINGS
  })

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEY_AUTH) === 'true'
    } catch {
      return false
    }
  })

  const [adminEmail, setAdminEmail] = useState<string>(DEFAULT_CREDS.email)

  // Wishlist state (persists across reloads)
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_WISHLIST)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) return parsed
      }
    } catch (e) {
      console.warn('Failed to load wishlist from localStorage:', e)
    }
    return []
  })

  const [isWishlistOpen, setIsWishlistOpen] = useState(false)

  // Gallery items state (persists to localStorage)
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_GALLERY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      }
    } catch (e) {
      console.warn('Failed to load gallery items from localStorage:', e)
    }
    return DEFAULT_GALLERY_ITEMS
  })

  // Community & Outreach images state (persists to localStorage)
  const [communityImages, setCommunityImages] = useState<{
    outreach: string[];
    exhibition: string[];
  }>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_COMMUNITY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (
          parsed &&
          Array.isArray(parsed.outreach) &&
          Array.isArray(parsed.exhibition)
        ) {
          return {
            outreach: parsed.outreach,
            exhibition: parsed.exhibition,
          }
        }
      }
    } catch (e) {
      console.warn('Failed to load community images from localStorage:', e)
    }
    return {
      outreach: DEFAULT_COMMUNITY_OUTREACH_IMAGES,
      exhibition: DEFAULT_COMMUNITY_EXHIBITION_IMAGES,
    }
  })

  // Currency preference state (persists to localStorage; auto-detects on first visit)
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CURRENCY) as CurrencyCode | null
      if (saved && CURRENCY_OPTIONS.some(c => c.code === saved)) return saved
    } catch {
      // ignore
    }
    return detectDefaultCurrency()
  })

  const currencyOption = CURRENCY_OPTIONS.find(c => c.code === currency) || CURRENCY_OPTIONS[0]

  const setCurrency = (code: CurrencyCode) => {
    setCurrencyState(code)
    try {
      localStorage.setItem(STORAGE_KEY_CURRENCY, code)
    } catch {
      // ignore
    }
  }

  const formatPrice = (usdPriceStr: string): string => {
    if (!usdPriceStr || currency === 'USD') return usdPriceStr
    return usdPriceStr.replace(/\$\s*([\d,]+(?:\.\d+)?)/g, (_match, numStr: string) => {
      const usdVal = parseFloat(numStr.replace(/,/g, ''))
      if (Number.isNaN(usdVal)) return _match
      const rawConverted = usdVal * currencyOption.rate
      const rounded = Math.round(rawConverted / currencyOption.roundTo) * currencyOption.roundTo
      return `${currencyOption.symbol}${rounded.toLocaleString('en-US')}`
    })
  }

  // Save wishlist on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_WISHLIST, JSON.stringify(wishlist))
    } catch (e) {
      console.warn('Failed to save wishlist to localStorage:', e)
    }
  }, [wishlist])

  const isInWishlist = (productId: string) => wishlist.includes(productId)

  const toggleWishlist = (productId: string) => {
    setWishlist(prev =>
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    )
  }

  const addToWishlist = (productId: string) => {
    setWishlist(prev => (prev.includes(productId) ? prev : [...prev, productId]))
  }

  const removeFromWishlist = (productId: string) => {
    setWishlist(prev => prev.filter(id => id !== productId))
  }

  const clearWishlist = () => {
    setWishlist([])
  }

  const openWishlist = () => setIsWishlistOpen(true)
  const closeWishlist = () => setIsWishlistOpen(false)

  // Save gallery items on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_GALLERY, JSON.stringify(galleryItems))
    } catch (e) {
      console.warn('Failed to save gallery items to localStorage:', e)
    }
  }, [galleryItems])

  const addGalleryItem = (item: Omit<GalleryItem, 'id'>) => {
    const newItem: GalleryItem = { ...item, id: `gallery-custom-${Date.now()}` }
    setGalleryItems(prev => [...prev, newItem])
  }

  const updateGalleryItem = (id: string, updates: Partial<GalleryItem>) => {
    setGalleryItems(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item))
  }

  const deleteGalleryItem = (id: string) => {
    setGalleryItems(prev => prev.filter(item => item.id !== id))
  }

  const reorderGalleryItems = (items: GalleryItem[]) => {
    setGalleryItems(items)
  }

  const resetGalleryToDefaults = () => {
    setGalleryItems(DEFAULT_GALLERY_ITEMS)
    localStorage.removeItem(STORAGE_KEY_GALLERY)
    setCommunityImages({
      outreach: DEFAULT_COMMUNITY_OUTREACH_IMAGES,
      exhibition: DEFAULT_COMMUNITY_EXHIBITION_IMAGES,
    })
    localStorage.removeItem(STORAGE_KEY_COMMUNITY)
  }

  // Save community images on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_COMMUNITY, JSON.stringify(communityImages))
    } catch (e) {
      console.warn('Failed to save community images to localStorage:', e)
    }
  }, [communityImages])

  const addCommunityImage = (section: 'outreach' | 'exhibition', src: string) => {
    const trimmed = src.trim()
    if (!trimmed) return
    setCommunityImages(prev => ({
      ...prev,
      [section]: [...prev[section], trimmed],
    }))
  }

  const removeCommunityImage = (section: 'outreach' | 'exhibition', index: number) => {
    setCommunityImages(prev => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index),
    }))
  }

  const resetCommunityImages = () => {
    setCommunityImages({
      outreach: DEFAULT_COMMUNITY_OUTREACH_IMAGES,
      exhibition: DEFAULT_COMMUNITY_EXHIBITION_IMAGES,
    })
    localStorage.removeItem(STORAGE_KEY_COMMUNITY)
  }

  // Save products on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products))
    } catch (e) {
      console.warn('Failed to save products to localStorage:', e)
    }
  }, [products])

  // Save settings on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(studioSettings))
    } catch (e) {
      console.warn('Failed to save settings to localStorage:', e)
    }
  }, [studioSettings])

  // Save announcements on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ANNOUNCEMENTS, JSON.stringify(announcementSettings))
    } catch (e) {
      console.warn('Failed to save announcements to localStorage:', e)
    }
  }, [announcementSettings])

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts(prev =>
      prev.map(p => (p.id === id ? { ...p, ...updates } : p))
    )
  }

  const addProduct = (newProduct: Product) => {
    setProducts(prev => [newProduct, ...prev])
  }

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id))
  }

  const resetToDefaults = () => {
    setProducts(initialProducts as Product[])
    setStudioSettings(DEFAULT_SETTINGS)
    setAnnouncementSettings(DEFAULT_ANNOUNCEMENT_SETTINGS)
    localStorage.removeItem(STORAGE_KEY_PRODUCTS)
    localStorage.removeItem(STORAGE_KEY_SETTINGS)
    localStorage.removeItem(STORAGE_KEY_ANNOUNCEMENTS)
    setGalleryItems(DEFAULT_GALLERY_ITEMS)
    localStorage.removeItem(STORAGE_KEY_GALLERY)
    setCommunityImages({
      outreach: DEFAULT_COMMUNITY_OUTREACH_IMAGES,
      exhibition: DEFAULT_COMMUNITY_EXHIBITION_IMAGES,
    })
    localStorage.removeItem(STORAGE_KEY_COMMUNITY)
  }

  const updateStudioSettings = (updates: Partial<StudioSettings>) => {
    setStudioSettings(prev => ({ ...prev, ...updates }))
  }

  const updateAnnouncementSettings = (updates: Partial<AnnouncementSettings>) => {
    setAnnouncementSettings(prev => ({ ...prev, ...updates }))
  }

  const addAnnouncementNote = (note: Omit<AnnouncementNote, 'id'>) => {
    const newNote: AnnouncementNote = {
      ...note,
      id: `note-${Date.now()}`
    }
    setAnnouncementSettings(prev => ({
      ...prev,
      notes: [...prev.notes, newNote]
    }))
  }

  const updateAnnouncementNote = (id: string, updates: Partial<AnnouncementNote>) => {
    setAnnouncementSettings(prev => ({
      ...prev,
      notes: prev.notes.map(n => (n.id === id ? { ...n, ...updates } : n))
    }))
  }

  const deleteAnnouncementNote = (id: string) => {
    setAnnouncementSettings(prev => ({
      ...prev,
      notes: prev.notes.filter(n => n.id !== id)
    }))
  }

  const getStoredCreds = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CREDS)
      if (saved) return JSON.parse(saved)
    } catch {}
    return DEFAULT_CREDS
  }

  const login = (email: string, pass: string): boolean => {
    const creds = getStoredCreds()
    const cleanEmail = email.trim().toLowerCase()
    const targetEmail = creds.email.trim().toLowerCase()

    if (cleanEmail === targetEmail && pass.trim() === creds.password.trim()) {
      setIsAuthenticated(true)
      setAdminEmail(creds.email)
      try {
        sessionStorage.setItem(STORAGE_KEY_AUTH, 'true')
      } catch {}
      return true
    }
    return false
  }

  const logout = () => {
    setIsAuthenticated(false)
    try {
      sessionStorage.removeItem(STORAGE_KEY_AUTH)
    } catch {}
  }

  const changePassword = (newPass: string): boolean => {
    if (!newPass || newPass.trim().length < 6) return false
    const creds = getStoredCreds()
    creds.password = newPass.trim()
    try {
      localStorage.setItem(STORAGE_KEY_CREDS, JSON.stringify(creds))
      return true
    } catch {
      return false
    }
  }

  const exportProductsJson = (): string => {
    return JSON.stringify(products, null, 2)
  }

  const importProductsJson = (jsonStr: string): boolean => {
    try {
      const parsed = JSON.parse(jsonStr)
      if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].id && parsed[0].name) {
        setProducts(parsed)
        return true
      }
    } catch (e) {
      console.error('Import products error:', e)
    }
    return false
  }

  return (
    <ProductContext.Provider
      value={{
        products,
        studioSettings,
        announcementSettings,
        isAuthenticated,
        adminEmail,
        updateProduct,
        addProduct,
        deleteProduct,
        resetToDefaults,
        updateStudioSettings,
        updateAnnouncementSettings,
        addAnnouncementNote,
        updateAnnouncementNote,
        deleteAnnouncementNote,
        login,
        logout,
        changePassword,
        exportProductsJson,
        importProductsJson,
        wishlist,
        wishlistCount: wishlist.length,
        isInWishlist,
        toggleWishlist,
        addToWishlist,
        removeFromWishlist,
        clearWishlist,
        isWishlistOpen,
        openWishlist,
        closeWishlist,
        // Gallery management
        galleryItems,
        addGalleryItem,
        updateGalleryItem,
        deleteGalleryItem,
        reorderGalleryItems,
        resetGalleryToDefaults,
        // Community & Outreach images
        communityOutreachImages: communityImages.outreach,
        communityExhibitionImages: communityImages.exhibition,
        addCommunityImage,
        removeCommunityImage,
        resetCommunityImages,
        // Currency switcher
        currency,
        currencyOption,
        setCurrency,
        formatPrice,
      }}
    >
      {children}
    </ProductContext.Provider>
  )
}

export const useProductStore = (): ProductContextType => {
  const context = useContext(ProductContext)
  if (!context) {
    throw new Error('useProductStore must be used within a ProductProvider')
  }
  return context
}
