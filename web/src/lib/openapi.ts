export const openApiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'Open NGO Directory API',
    version: '1.0.0',
    description: 'Public REST API for the Open NGO Directory — 190+ Malaysian NGOs and 730+ volunteer roles. No API key required.',
    license: { name: 'CC BY-NC 4.0', url: 'https://creativecommons.org/licenses/by-nc/4.0/' },
    contact: { name: 'GitHub', url: 'https://github.com/mfrashad/OpenNGO' },
  },
  servers: [
    { url: 'https://www.openngo.my', description: 'Production' },
    { url: 'https://open-ngo.vercel.app', description: 'Staging' },
  ],
  paths: {
    '/api/v1/companies': {
      get: {
        operationId: 'listCompanies',
        summary: 'List NGOs',
        parameters: [
          { name: 'q', in: 'query', schema: { type: 'string' }, description: 'Keyword search (name, description)' },
          { name: 'include_english', in: 'query', schema: { type: 'boolean', default: false }, description: 'For supported Malay queries, append English keyword matches after original matches.' },
          { name: 'location', in: 'query', schema: { type: 'string' }, description: 'Location slug, e.g. "kuala-lumpur"', 'x-taxonomy': 'location' },
          { name: 'type', in: 'query', schema: { type: 'string' }, description: 'Organisation type slug, e.g. "ngo", "social-enterprise"', 'x-taxonomy': 'company-type' },
          { name: 'category', in: 'query', schema: { type: 'string' }, description: 'Cause slug, e.g. "education", "child-poverty"', 'x-taxonomy': 'category' },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 24 } },
          { name: 'offset', in: 'query', schema: { type: 'integer', minimum: 0, default: 0 } },
        ],
        responses: {
          200: {
            description: 'Paginated list of NGOs',
            content: { 'application/json': { schema: { '$ref': '#/components/schemas/CompanyListEnvelope' } } },
          },
          400: { description: 'Invalid query parameter', content: { 'application/json': { schema: { '$ref': '#/components/schemas/ErrorEnvelope' } } } },
        },
      },
    },
    '/api/v1/jobs': {
      get: {
        operationId: 'listJobs',
        summary: 'List volunteer roles',
        parameters: [
          { name: 'q', in: 'query', schema: { type: 'string' }, description: 'Keyword search' },
          { name: 'location', in: 'query', schema: { type: 'string' }, description: 'Location slug', 'x-taxonomy': 'location' },
          { name: 'category', in: 'query', schema: { type: 'string' }, description: 'Cause slug', 'x-taxonomy': 'category' },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 24 } },
          { name: 'offset', in: 'query', schema: { type: 'integer', minimum: 0, default: 0 } },
        ],
        responses: {
          200: {
            description: 'Paginated list of volunteer roles',
            content: { 'application/json': { schema: { '$ref': '#/components/schemas/JobListEnvelope' } } },
          },
          400: { description: 'Invalid query parameter', content: { 'application/json': { schema: { '$ref': '#/components/schemas/ErrorEnvelope' } } } },
        },
      },
    },
    '/api/v1/listings/{slug}': {
      get: {
        operationId: 'getListing',
        summary: 'Get a single NGO or volunteer role',
        parameters: [
          { name: 'slug', in: 'path', required: true, schema: { type: 'string' }, description: 'Listing slug, e.g. "kechara-soup-kitchen"' },
        ],
        responses: {
          200: {
            description: 'Single listing',
            content: { 'application/json': { schema: { '$ref': '#/components/schemas/ListingEnvelope' } } },
          },
          404: { description: 'Not found', content: { 'application/json': { schema: { '$ref': '#/components/schemas/ErrorEnvelope' } } } },
        },
      },
    },
    '/api/v1/taxonomies/{taxonomy}': {
      get: {
        operationId: 'listTaxonomy',
        summary: 'List filter values for a taxonomy',
        parameters: [
          {
            name: 'taxonomy', in: 'path', required: true,
            schema: { type: 'string', enum: ['location', 'category', 'company-type', 'job-qualification', 'job-vacancy-type'] },
          },
        ],
        responses: {
          200: {
            description: 'Taxonomy terms',
            content: { 'application/json': { schema: { '$ref': '#/components/schemas/TaxonomyListEnvelope' } } },
          },
          404: { description: 'Unknown taxonomy', content: { 'application/json': { schema: { '$ref': '#/components/schemas/ErrorEnvelope' } } } },
        },
      },
    },
    '/api/mcp': {
      post: {
        operationId: 'mcpEndpoint',
        summary: 'MCP server endpoint (JSON-RPC 2.0)',
        description: 'Model Context Protocol server. Supports tools: search_ngos, get_ngo, list_taxonomy.',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', description: 'JSON-RPC 2.0 request' } } },
        },
        responses: {
          200: { description: 'JSON-RPC response' },
        },
      },
    },
  },
  components: {
    schemas: {
      TaxonomyTerm: {
        type: 'object',
        required: ['taxonomy', 'term_slug', 'term_label'],
        properties: {
          taxonomy: { type: 'string', example: 'location' },
          term_slug: { type: 'string', example: 'kuala-lumpur' },
          term_label: { type: 'string', example: 'Kuala Lumpur' },
        },
      },
      Meta: {
        type: 'object',
        required: ['total', 'limit', 'offset'],
        properties: {
          total: { type: 'integer', description: 'Total matching records (unpaginated)', example: 190 },
          limit: { type: 'integer', example: 24 },
          offset: { type: 'integer', example: 0 },
        },
      },
      BaseListing: {
        type: 'object',
        required: ['slug', 'url', 'kind', 'name', 'taxonomies'],
        properties: {
          slug: { type: 'string', example: 'kechara-soup-kitchen' },
          url: { type: 'string', format: 'uri', description: 'Source URL on wikiimpact.com' },
          kind: { type: 'string', enum: ['company', 'job'] },
          name: { type: 'string', example: 'Kechara Soup Kitchen' },
          tagline: { type: ['string', 'null'] },
          description: { type: ['string', 'null'] },
          logo_url: { type: ['string', 'null'], format: 'uri' },
          banner_url: { type: ['string', 'null'], format: 'uri' },
          gallery: { type: 'array', items: { type: 'string', format: 'uri' } },
          location: { type: ['string', 'null'], example: 'Kuala Lumpur' },
          address: { type: ['string', 'null'] },
          latitude: { type: ['number', 'null'] },
          longitude: { type: ['number', 'null'] },
          email: { type: ['string', 'null'], format: 'email' },
          phone: { type: ['string', 'null'] },
          website: { type: ['string', 'null'], format: 'uri' },
          socials: { type: 'object', additionalProperties: { type: 'string' } },
          last_modified: { type: ['string', 'null'], format: 'date-time' },
          taxonomies: { type: 'array', items: { '$ref': '#/components/schemas/TaxonomyTerm' } },
        },
      },
      Company: {
        allOf: [
          { '$ref': '#/components/schemas/BaseListing' },
          {
            type: 'object',
            properties: {
              kind: { type: 'string', enum: ['company'] },
              company_type: { type: ['string', 'null'], example: 'NGO' },
              registration_no: { type: ['string', 'null'], example: 'PPM-001-07-07032015' },
            },
          },
        ],
      },
      Job: {
        allOf: [
          { '$ref': '#/components/schemas/BaseListing' },
          {
            type: 'object',
            properties: {
              kind: { type: 'string', enum: ['job'] },
              responsibilities: { type: ['string', 'null'] },
              requirements: { type: ['string', 'null'] },
              working_arrangements: { type: ['string', 'null'] },
              apply_url: { type: ['string', 'null'], format: 'uri' },
              job_vacancy_type: { type: ['string', 'null'] },
              has_deadline: { type: 'boolean' },
              event_date: { type: ['string', 'null'] },
            },
          },
        ],
      },
      ErrorEnvelope: {
        type: 'object',
        required: ['error'],
        properties: {
          error: {
            type: 'object',
            required: ['code', 'message'],
            properties: {
              code: { type: 'string', example: 'not_found' },
              message: { type: 'string', example: "Listing 'bogus' not found." },
              details: { type: 'object', additionalProperties: true },
            },
          },
        },
      },
      CompanyListEnvelope: {
        type: 'object',
        required: ['data', 'meta'],
        properties: {
          data: { type: 'array', items: { '$ref': '#/components/schemas/Company' } },
          meta: { '$ref': '#/components/schemas/Meta' },
        },
      },
      JobListEnvelope: {
        type: 'object',
        required: ['data', 'meta'],
        properties: {
          data: { type: 'array', items: { '$ref': '#/components/schemas/Job' } },
          meta: { '$ref': '#/components/schemas/Meta' },
        },
      },
      TaxonomyListEnvelope: {
        type: 'object',
        required: ['data', 'meta'],
        properties: {
          data: { type: 'array', items: { '$ref': '#/components/schemas/TaxonomyTerm' } },
          meta: { '$ref': '#/components/schemas/Meta' },
        },
      },
      ListingEnvelope: {
        type: 'object',
        required: ['data'],
        properties: {
          data: { oneOf: [{ '$ref': '#/components/schemas/Company' }, { '$ref': '#/components/schemas/Job' }] },
        },
      },
    },
  },
}
