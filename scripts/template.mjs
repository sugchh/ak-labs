// The files of Payload's shop template that still stand, each by its name, so that no new file is one of them. The
// store's rules for its looks (store-styles.mjs) and for its types (strict-types.mjs) leave these out. The step that
// replaces one takes it off: template.test.mjs fails for a name that no file has any more.

/** Those among the store's own parts. */
export const TEMPLATE_PARTS = [
  "src/components/{AccountNav,AdminBar,BeforeDashboard,BeforeLogin,Cart,CollectionArchive,Footer,Grid,Header,Link}/**",
  "src/components/{LivePreviewListener,LoadingSpinner,Media,Message,OrderItem,OrderStatus,ProductGridItem}/**",
  "src/components/{ProductItem,RenderParams,RichText,RouteError,Search,addresses}/**",
  "src/components/Price.tsx",
  "src/components/checkout/{CheckoutAddresses,CheckoutPage,ConfirmOrder,GuestEmail}.tsx",
  "src/components/forms/{AccountForm,AddressForm,CheckoutForm,CreateAccountForm,FindOrderForm}/**",
  "src/components/forms/{ForgotPasswordForm,LoginForm}/**",
  "src/components/forms/{FormError,FormItem}.tsx",
  "src/components/product/{Gallery,ProductDescription,StockIndicator,VariantSelector}.tsx",
  "src/components/icons/logo.tsx",
  "src/components/layout/search/**",
  "src/components/ui/{button,carousel,checkbox,dialog,input,label,select,template-sheet,textarea}.tsx",
]

/** All of them: those, and its pages, its blocks, its example content and what only these use. */
export const TEMPLATE = [
  ...TEMPLATE_PARTS,
  "src/app/(app)/**",
  "src/blocks/{ArchiveBlock,Banner,CallToAction,Carousel,Content,Form,MediaBlock,ThreeItemGrid}/**",
  "src/blocks/RenderBlocks.tsx",
  "src/endpoints/seed/**",
  "src/heros/**",
  "src/providers/{HeaderTheme,Theme}/**",
]
