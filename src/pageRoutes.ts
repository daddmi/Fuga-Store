export type DashboardRole = 'customer' | 'vendor' | 'agent' | 'admin'

export type ProtectedPageRoute = {
  path: string
  title: string
  role: DashboardRole
  description: string
}

export const protectedPageRoutes: ProtectedPageRoute[] = [
  { path: '/account/profile', title: 'My profile', role: 'customer', description: 'View the personal profile attached to your authenticated account.' },
  { path: '/account/profile/edit', title: 'Edit profile', role: 'customer', description: 'Update account details supported by the verified authentication profile.' },
  { path: '/orders/:orderId/payment-evidence', title: 'Payment evidence', role: 'customer', description: 'Review payment submission and confirmation status for an order.' },
  { path: '/account/favourites', title: 'My favourites', role: 'customer', description: 'Review saved products and remove favourites.' },
  { path: '/account/service-requests', title: 'My service requests', role: 'customer', description: 'Track provider responses, quotations and service progress.' },
  { path: '/account/service-requests/:requestId', title: 'Service request details', role: 'customer', description: 'Review a service request, quote history and agreed scope.' },
  { path: '/account/property-inspections', title: 'My property inspections', role: 'customer', description: 'Review inspection requests, schedules and payment status.' },
  { path: '/account/property-inspections/:inspectionId', title: 'Inspection details', role: 'customer', description: 'Review one inspection request and its current status.' },
  { path: '/account/complaints', title: 'My complaints', role: 'customer', description: 'Submit and track complaints related to marketplace activity.' },
  { path: '/account/notifications', title: 'Notifications', role: 'customer', description: 'Review account notifications and open related records.' },
  { path: '/account/change-password', title: 'Change password', role: 'customer', description: 'Update the password for your authenticated account.' },
  { path: '/account/security', title: 'Account security', role: 'customer', description: 'Review authentication and session security options.' },

  { path: '/vendor/profile', title: 'Vendor profile', role: 'vendor', description: 'Review the verified public and private vendor profile.' },
  { path: '/vendor/profile/edit', title: 'Edit vendor profile', role: 'vendor', description: 'Update vendor details subject to the existing verification workflow.' },
  { path: '/vendor/products', title: 'My products', role: 'vendor', description: 'Review products and current stock.' },
  { path: '/vendor/products/new', title: 'Add product', role: 'vendor', description: 'Create a product listing with accurate price, stock and images.' },
  { path: '/vendor/products/:productId/edit', title: 'Edit product', role: 'vendor', description: 'Update an existing product listing and its availability.' },
  { path: '/vendor/products/:productId/images', title: 'Product images', role: 'vendor', description: 'Manage the approved images for a product listing.' },
  { path: '/vendor/orders', title: 'Vendor orders', role: 'vendor', description: 'Review incoming orders and fulfilment status.' },
  { path: '/vendor/orders/:orderId', title: 'Vendor order details', role: 'vendor', description: 'Review order items, collection and payment status for this vendor.' },
  { path: '/vendor/orders/:orderId/payment-confirmation', title: 'Payment confirmation', role: 'vendor', description: 'Confirm only funds actually received in the vendor bank account.' },
  { path: '/vendor/collections', title: 'Collection management', role: 'vendor', description: 'Manage agreed collection dates, locations and handover status.' },
  { path: '/vendor/bank-account', title: 'Vendor bank account', role: 'vendor', description: 'Manage verified bank details used for direct customer payments.' },
  { path: '/vendor/notifications', title: 'Vendor notifications', role: 'vendor', description: 'Review notifications and related records.' },
  { path: '/vendor/complaints', title: 'Vendor complaints', role: 'vendor', description: 'Review complaints related to the vendor’s listings and orders.' },
  { path: '/vendor/settings', title: 'Vendor settings', role: 'vendor', description: 'Review business preferences and account settings.' },
  { path: '/vendor/security', title: 'Vendor account security', role: 'vendor', description: 'Review authentication and session security options.' },

  { path: '/agent/profile', title: 'Agent profile', role: 'agent', description: 'Review the approved property-agent profile.' },
  { path: '/agent/properties', title: 'My properties', role: 'agent', description: 'Review property listings and current availability.' },
  { path: '/agent/properties/new', title: 'Add property', role: 'agent', description: 'Create an accurate property listing and inspection fee.' },
  { path: '/agent/properties/:propertyId/edit', title: 'Edit property', role: 'agent', description: 'Update property details and availability.' },
  { path: '/agent/properties/:propertyId/images', title: 'Property images', role: 'agent', description: 'Manage images associated with an approved property listing.' },
  { path: '/agent/inspections', title: 'Inspection requests', role: 'agent', description: 'Review customer requests and upcoming inspection schedules.' },
  { path: '/agent/inspections/:inspectionId', title: 'Inspection request details', role: 'agent', description: 'Review a customer inspection request and respond to it.' },
  { path: '/agent/inspection-payments', title: 'Inspection payment management', role: 'agent', description: 'Review customer payment references and confirm actual receipt.' },
  { path: '/agent/notices', title: 'Agent notices', role: 'agent', description: 'Review platform notices relevant to property agents.' },
  { path: '/agent/notifications', title: 'Agent notifications', role: 'agent', description: 'Review notifications and related records.' },
  { path: '/agent/settings', title: 'Agent settings', role: 'agent', description: 'Review property-agent preferences and settings.' },

  { path: '/admin/vendors', title: 'Vendor applications', role: 'admin', description: 'Review vendor applications and verification status.' },
  { path: '/admin/listings', title: 'Product listings', role: 'admin', description: 'Review and moderate product listings.' },
  { path: '/admin/orders', title: 'Order management', role: 'admin', description: 'Review order and fulfilment records.' },
  { path: '/admin/complaints', title: 'Complaint management', role: 'admin', description: 'Review open complaints and their status.' },
  { path: '/admin/notifications', title: 'Notifications management', role: 'admin', description: 'Review notification records and announcement history.' },
  { path: '/admin/users', title: 'User management', role: 'admin', description: 'Search users and review account status.' },
  { path: '/admin/users/:userId', title: 'User details', role: 'admin', description: 'Review an individual user account and permitted administrative actions.' },
  { path: '/admin/vendors/:vendorId', title: 'Vendor application details', role: 'admin', description: 'Review verification records and decide vendor application status.' },
  { path: '/admin/agents', title: 'Property agent applications', role: 'admin', description: 'Review property-agent applications.' },
  { path: '/admin/agents/:agentId', title: 'Property agent details', role: 'admin', description: 'Review verification records and decide property-agent application status.' },
  { path: '/admin/products', title: 'Product management', role: 'admin', description: 'Review and moderate product listings.' },
  { path: '/admin/products/:productId', title: 'Product moderation', role: 'admin', description: 'Review a product listing and record a moderation decision.' },
  { path: '/admin/properties', title: 'Property management', role: 'admin', description: 'Review property listings and current availability.' },
  { path: '/admin/properties/:propertyId', title: 'Property moderation', role: 'admin', description: 'Review a property listing and record a moderation decision.' },
  { path: '/admin/categories', title: 'Category management', role: 'admin', description: 'Manage marketplace categories.' },
  { path: '/admin/orders/:orderId', title: 'Order details and management', role: 'admin', description: 'Review order, payment and collection records.' },
  { path: '/admin/complaints/:complaintId', title: 'Complaint resolution', role: 'admin', description: 'Investigate a complaint and record a reasoned resolution.' },
  { path: '/admin/announcements', title: 'Announcements management', role: 'admin', description: 'Create and manage platform announcements.' },
  { path: '/admin/featured-products', title: 'Featured products management', role: 'admin', description: 'Select and order featured products.' },
  { path: '/admin/audit-logs', title: 'Audit logs', role: 'admin', description: 'Review non-editable records of important administrative actions.' },
  { path: '/admin/settings', title: 'Admin settings', role: 'admin', description: 'Manage approved platform settings.' },
  { path: '/admin/security', title: 'Admin account security', role: 'admin', description: 'Review authentication and session security options.' },
]
