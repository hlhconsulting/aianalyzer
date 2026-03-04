'use strict';
// Loaded via --require before ANY module is imported.
// Disables TLS certificate verification for antivirus/corporate SSL inspection.
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
