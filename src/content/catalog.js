// The service catalogue drives the HTML, cross-links, film captions and SEO metadata.
export default [
  {
    id: 'web-applications',
    name: 'Web applications',
    type: 'Web application',
    icon: 'code',
    color: '#d1fc3c',
    title: 'Custom Web Application Development',
    lead: 'Give customers a place to book, order and manage accounts. We build web applications, commerce platforms and staff portals around the same data.',
    short: 'Customer portals, booking and self-service',
    film: 'Booking a session',
    summary:
      'A customer chooses Wednesday and the 2 PM session. The booking screen confirms the date and time after the customer selects Book session.',
    prompt: 'Two people want the last appointment. Who gets it?',
    steps: [
      [
        'Check availability',
        'The booking screen checks the scheduling service before showing a time. It refreshes the available sessions when a customer changes the date.',
        'Calendar',
        '2 PM available',
      ],
      [
        'Hold the slot',
        'When a customer picks a time, the server checks it again and reserves it in one transaction. A second customer sees the next available time.',
        'Reservation',
        'Temporary hold',
      ],
      [
        'Confirm once',
        'A unique booking reference ties retries to one request. When the customer confirms, the system releases unused holds and updates the staff calendar.',
        'Staff calendar',
        'Booking saved',
      ],
    ],
    exception: [
      'Two requests arrive together',
      'Only one hold succeeds. The other customer keeps their form details and can pick a different time.',
      'Slot taken',
      'Offer another time',
    ],
    deliver: [
      'Responsive customer portal with sign-in and account history',
      'Staff calendar with roles, change history and cancellation rules',
      'Automated tests for competing bookings, time zones and expired holds',
    ],
    faq: [
      [
        'Can we keep our current scheduling system?',
        'Yes, if it exposes the availability and reservation controls the new portal needs. We check its API first and agree which system owns the booking.',
      ],
      [
        'How do we know the portal works on a phone?',
        'We test the complete booking flow at small screen sizes, with a touchscreen, with a keyboard and on a slow connection. The same tests cover cancellation and rescheduling.',
      ],
    ],
    related: [1, 4],
  },
  {
    id: 'mobile-apps',
    name: 'Mobile apps',
    type: 'Mobile app',
    icon: 'phone',
    color: '#79ceff',
    title: 'iOS and Android App Development',
    lead: 'Launch an iOS or Android app for customers, staff or both. We design for touch, test on real devices and build offline support where it matters.',
    short: 'iOS, Android and offline field tools',
    film: 'Completing a delivery',
    summary:
      'A driver follows a route to Park Street. At the destination the driver confirms delivery, and proof is saved on the device.',
    prompt: 'What happens when the driver loses signal?',
    steps: [
      [
        'Load the route',
        'Before the driver leaves, the app stores the assigned stops and instructions on the phone. The route stays readable between connections.',
        'Route',
        '3 stops ready',
      ],
      [
        'Save at the door',
        'The driver confirms the delivery. The app stores proof and a unique event ID locally before showing a saved status.',
        'Device',
        'Proof saved',
      ],
      [
        'Sync with dispatch',
        'Once the server acknowledges the event, dispatch sees the delivery. The app marks it as synced and clears the pending upload.',
        'Dispatch',
        'Delivery synced',
      ],
    ],
    exception: [
      'The phone goes offline',
      'Proof stays in the upload queue. The driver can keep working and see what still needs to sync when the connection returns.',
      'Offline',
      'Upload queued',
    ],
    deliver: [
      'iOS and Android app with role-specific task lists',
      'Offline storage and a sync queue with visible retry states',
      'Device test plan covering permissions, low battery and network changes',
    ],
    faq: [
      [
        'Will we need two separate apps?',
        'We start with the device features you need. A shared codebase suits many workflows. Dedicated native components can handle requirements such as background location or hardware scanners.',
      ],
      [
        'How do we release updates to drivers?',
        'We can distribute a pilot to a small group, check crashes and sync errors, then expand the rollout through the stores or your company’s device management system.',
      ],
    ],
    related: [2, 4],
  },
  {
    id: 'business-systems',
    name: 'Business systems',
    type: 'Business system',
    icon: 'layers',
    color: '#ffc370',
    title: 'Custom ERP and Business Software',
    lead: 'Connect sales, inventory and dispatch in one workspace. Each team sees what it can promise, what is reserved and what has already left the warehouse.',
    short: 'ERP, inventory and operations',
    film: 'From order to dispatch',
    summary:
      'A new order reserves 12 of 60 units. Available stock drops to 48, the order joins the dispatch queue, and the warehouse marks it dispatched.',
    prompt: 'Can sales promise stock while the warehouse is packing?',
    steps: [
      [
        'Record demand',
        'Sales confirms an order for 12 units. The system checks the right warehouse and records the customer, order lines and required date.',
        'Order GX-142',
        '12 requested',
      ],
      [
        'Reserve inventory',
        'The reservation reduces the available balance from 60 to 48. Physical stock stays at 60 until the team dispatches the order.',
        'Available stock',
        '48 units',
      ],
      [
        'Post dispatch',
        'The warehouse confirms the pick. One stock movement records the shipment, clears its reservation and links back to the order.',
        'Dispatch',
        '12 shipped',
      ],
    ],
    exception: [
      'The picker finds damaged units',
      'The team places the damaged units on hold. Sales sees the shortage and can choose a partial shipment or wait for replacement stock.',
      'Pick exception',
      'Review shortage',
    ],
    deliver: [
      'Order, inventory and dispatch screens with role-based approvals',
      'Stock ledger with movement history and reconciliation reports',
      'Data migration plan with an opening-balance check and a pilot cutover',
    ],
    faq: [
      [
        'Can we start with one department?',
        'Yes. For example, we can introduce stock reservations in one warehouse, reconcile the results with your existing records and add other branches in stages.',
      ],
      [
        'Can our accounting software stay in place?',
        'We can map the approved invoices, credits and payment references to an existing accounting package. A reconciliation view flags any records that fail to transfer.',
      ],
    ],
    related: [4, 3],
  },
  {
    id: 'ai-automation',
    name: 'AI & automation',
    type: 'AI & automation',
    icon: 'spark',
    color: '#c3a1ff',
    title: 'AI Solutions and Workflow Automation',
    lead: 'Put AI to work on documents, search and customer support. We connect assistants to your data and give people control over sensitive decisions.',
    short: 'AI assistants, document processing and review',
    film: 'Reviewing a booking request',
    summary:
      'A message asks to move a booking to Friday afternoon. The system highlights the requested time, suggests rescheduling and waits for an agent to approve the draft.',
    prompt: 'How does a message become a safe action?',
    steps: [
      [
        'Read the request',
        'A message arrives in the support inbox. The workflow selects the permitted fields and identifies a possible change to a booking.',
        'Inbox',
        'Change requested',
      ],
      [
        'Check the evidence',
        'The assistant extracts the requested day and time. The workflow checks required fields against the booking record and highlights the source text.',
        'Draft',
        'Friday afternoon',
      ],
      [
        'Ask for approval',
        'An agent compares the suggestion with the original message and edits the reply. Only an approved action can reach the booking system.',
        'Agent review',
        'Draft approved',
      ],
    ],
    exception: [
      'The customer gives two dates',
      'The workflow flags the conflict and drafts a clarification question. The existing booking stays in place until the customer confirms.',
      'Ambiguous date',
      'Ask for clarification',
    ],
    deliver: [
      'Workflow map with explicit approval and escalation rules',
      'Reviewer inbox with source highlights and a record of decisions',
      'Evaluation examples covering missing fields, conflicts and unsupported requests',
    ],
    faq: [
      [
        'How do you measure whether automation helps?',
        'We compare reviewer corrections, handling time and missed exceptions on an agreed sample of requests. We also track which cases are safest to leave entirely with people.',
      ],
      [
        'Can the assistant change records by itself?',
        'In this design it can propose changes. A separate permission check and an approved action are required before the application updates a record.',
      ],
    ],
    related: [2, 0],
  },
  {
    id: 'cloud-integrations',
    name: 'Cloud & integrations',
    type: 'Cloud integration',
    icon: 'cloud',
    color: '#59f3cd',
    title: 'Cloud Engineering and API Integrations',
    lead: 'Connect your storefront, ERP and internal tools through APIs. See which records arrived, which need another attempt and which need a person.',
    short: 'APIs, cloud delivery and monitoring',
    film: 'Recovering an order event',
    summary:
      'A store sends an order through a queue. The ERP times out. The queue retries the event using the same reference and the ERP records one order.',
    prompt: 'The ERP times out. Did the order arrive?',
    steps: [
      [
        'Accept the event',
        'The integration validates the order, assigns a stable reference and writes it to a durable queue before acknowledging the store.',
        'Store',
        'Order received',
      ],
      [
        'Deliver with a reference',
        'A worker sends the order to the ERP. It records each attempt against the same reference so operations can follow the full delivery history.',
        'Queue',
        'Event sent',
      ],
      [
        'Reconcile the result',
        'The worker checks the destination reference before retrying. The order appears once in the ERP, and the delivery record shows the acknowledgement.',
        'ERP',
        'One order synced',
      ],
    ],
    exception: [
      'The ERP stays unavailable',
      'After a limited number of retries the integration isolates the event and alerts operations. A reviewer can reconcile the reference and replay it after recovery.',
      'Retry limit',
      'Review queue',
    ],
    deliver: [
      'Documented API contracts, field mappings and failure responses',
      'Repeatable deployment pipeline with staging and rollback steps',
      'Delivery monitoring, alerts and a tested recovery guide for operators',
    ],
    faq: [
      [
        'Can you connect an older system without an API?',
        'We check for a supported import, export or file transfer first. We then agree a sync schedule and design reconciliation around the limits of that interface.',
      ],
      [
        'What happens if a release breaks the connection?',
        'We test contracts in staging and monitor failures after rollout. A rollback restores the previous version while the queue retains work that still needs attention.',
      ],
    ],
    related: [0, 2],
  },
  {
    id: 'ui-ux-design',
    name: 'UI/UX design',
    type: 'UI/UX design',
    icon: 'pen',
    color: '#ff987d',
    title: 'UI/UX Design and Interactive Prototyping',
    lead: 'Test the hardest part of your product before development. We turn real tasks into clickable prototypes and reusable interface components.',
    short: 'Research, prototyping and design systems',
    film: 'Designing a ticket purchase',
    summary:
      'A layout for a day pass changes from wireframe to a finished ticket screen. A visitor selects the pass and sees the selection confirmed.',
    prompt: 'Can a first-time visitor choose the right ticket?',
    steps: [
      [
        'Map the decision',
        'We observe how a visitor compares dates, prices and entry rules. A wireframe puts the details they need beside the ticket choice.',
        'Wireframe',
        'Day pass visible',
      ],
      [
        'Test the prototype',
        'A visitor tries the flow on a phone. We watch for hesitation and check whether they can change the date without losing a selection.',
        'Prototype',
        'Pass selected',
      ],
      [
        'Specify every state',
        'The handoff covers focus, loading, sold-out and confirmation states. Developers receive the components, layout rules and acceptance criteria together.',
        'Design system',
        'States documented',
      ],
    ],
    exception: [
      'The ticket sells out mid-flow',
      'We test a recovery screen that explains what changed, keeps the chosen date in view and offers the next available session.',
      'Sold out',
      'Show alternatives',
    ],
    deliver: [
      'Research notes and a prioritised map of the customer journey',
      'Responsive prototype with tested success and recovery paths',
      'Reusable design components with type, spacing, contrast and interaction notes',
    ],
    faq: [
      [
        'Can you improve just one screen?',
        'Yes. We start with its role in the complete task, inspect the steps immediately before and after it and prototype the smallest change that addresses the problem.',
      ],
      [
        'Will our developers be able to use the design?',
        'We hand over named components and their responsive rules, then review the implementation together on representative devices and with keyboard navigation.',
      ],
    ],
    related: [0, 1],
  },
  {
    id: 'iot-solutions',
    name: 'IoT solutions',
    type: 'IoT solution',
    icon: 'sensor',
    color: '#5df7d4',
    title: 'IoT Solutions and Connected Devices',
    lead: 'Connect sensors and equipment to a dashboard your team can act on. We build device software, data pipelines and alerts for real sites.',
    short: 'Sensors, device software and monitoring',
    film: 'Cooling a greenhouse',
    summary:
      'A sensor reports a rise from 24°C to 32°C. In this simulation, the controller turns on the fan at 30°C. The reading falls to 27°C.',
    prompt: 'What happens when the internet drops at the greenhouse?',
    steps: [
      [
        'Read the sensor',
        'A local controller checks each reading against its timestamp and the sensor’s working range. The dashboard shows the latest valid measurement.',
        'Temperature',
        '24°C',
      ],
      [
        'Respond on site',
        'The controller monitors the configured threshold even when the cloud is unreachable. At 30°C the fan starts, and the controller records the change.',
        'Local rule',
        'Fan running',
      ],
      [
        'Catch up after an outage',
        'The gateway sends stored readings in order. The dashboard updates the temperature history without sending a second alert for the same event.',
        'Connection restored',
        'History synced',
      ],
    ],
    exception: [
      'A sensor stops reporting',
      'The dashboard marks the last reading as stale and notifies the operator. The site team defines the fallback behaviour before deployment.',
      'Device offline',
      'Check sensor',
    ],
    deliver: [
      'Device and gateway prototype with a hardware list and site connectivity plan',
      'Monitoring dashboard with trends, device status and alert thresholds',
      'Field testing, installation notes and a plan for updates and maintenance',
    ],
    faq: [
      [
        'Can you connect equipment we already own?',
        'We start with the model, interface and a sample reading. If a device cannot transmit directly, we can test a gateway before you commit to new hardware.',
      ],
      [
        'Can the system support several locations?',
        'Yes. We group devices by site and assign operators to the locations they manage. A pilot at one site helps us check connectivity and installation costs.',
      ],
    ],
    related: [4, 1, 3],
  },
  {
    id: 'game-development',
    name: 'Game development',
    type: 'Game development',
    icon: 'game',
    color: '#aab7ff',
    title: 'Game Development for Mobile and Web',
    lead: 'Build a game people want to play again. We prototype the controls, design levels and tune performance for mobile and browser players.',
    short: 'Original games, 3D worlds and playable ads',
    film: 'Flying through the gates',
    summary:
      'A small craft banks across a canyon. Each gate tests a change of direction. A clean run earns three points.',
    prompt: 'How do you make the first turn feel right?',
    steps: [
      [
        'Prototype one movement',
        'We start with a short playable course. Steering speed, momentum and gate width can change independently while players try each version.',
        'Prototype',
        'Steering test',
      ],
      [
        'Watch the first run',
        'We look for the point where players miss a turn or misunderstand a cue. The next build changes the camera, the course or the timing to address that moment.',
        'Playtest',
        'Gate two',
      ],
      [
        'Test on target devices',
        'We check touch targets, input delay and the busiest scenes on the agreed devices. The release includes a tested build and a list of remaining performance limits.',
        'Release build',
        'Course ready',
      ],
    ],
    exception: [
      'The frame rate drops during a turn',
      'We profile the scene and reduce expensive effects first. Movement uses elapsed time so the same input produces comparable steering on slower screens.',
      'Performance',
      'Adjust effects',
    ],
    deliver: [
      'Playable prototype with the core controls, scoring rules and a sample level',
      'Original characters, environments and interface assets for the agreed style',
      'Mobile or web build with a device test report and a release checklist',
    ],
    faq: [
      [
        'Can you make a game for a campaign?',
        'Yes. A short browser game can introduce a product and lead players to an offer. We agree how participation and conversions will be measured before launch.',
      ],
      [
        'Can we test the idea before commissioning all the artwork?',
        'Yes. A first version can use simple shapes to test the rules and controls. A small finished scene then establishes the art direction and budget.',
      ],
    ],
    related: [1, 8, 5],
  },
  {
    id: 'digital-marketing',
    name: 'Digital marketing',
    type: 'Digital marketing',
    icon: 'speaker',
    color: '#ffa977',
    title: 'Digital Marketing, SEO and Paid Media',
    lead: 'Reach the right audience through search, social and paid campaigns. We build landing pages and track the enquiries and sales they generate.',
    short: 'SEO, paid media and conversion tracking',
    film: 'Comparing two landing pages',
    summary:
      'Two sample pages receive 500 visits each. Page A generates 20 leads and page B generates 35. The team checks lead quality before increasing spend.',
    prompt: 'Which campaign brings customers who actually buy?',
    steps: [
      [
        'Agree on a conversion',
        'A completed enquiry, a booked appointment and a paid order have different values. We choose the outcome, define its tracking event and agree on a baseline.',
        'Goal',
        'Qualified lead',
      ],
      [
        'Compare the same audience',
        'We test one change at a time and label the traffic source. In the demo, page B turns 7% of visits into leads, compared with 4% for page A.',
        'Page comparison',
        '4% vs 7%',
      ],
      [
        'Follow the lead to a sale',
        'We match campaign data with sales outcomes where permissions allow. Your report shows lead quality, acquisition costs and what to test next.',
        'Review',
        'Cost per sale',
      ],
    ],
    exception: [
      'Clicks increase but sales stay flat',
      'We check the tracking setup, match the ad promise to the landing page and review the checkout journey before recommending a budget change.',
      'Conversion gap',
      'Review funnel',
    ],
    deliver: [
      'Technical SEO review and a content plan based on customer search intent',
      'Campaign creative, landing pages and agreed paid media budgets',
      'Conversion tracking plan and a performance report with next experiments',
    ],
    faq: [
      [
        'Can you work with our existing website?',
        'Yes. We review its search visibility, page speed and conversion path. We then agree which changes your team will make and which we will implement.',
      ],
      [
        'Who owns our ad accounts and campaign data?',
        'We recommend using accounts your business controls and assigning project access to the people who need it. We agree on reporting and handover at the start.',
      ],
    ],
    related: [0, 5, 7],
  },
  {
    id: 'custom-software',
    name: 'Custom software',
    type: 'Custom software',
    icon: 'blocks',
    color: '#8bd7ff',
    title: 'Custom Software Development',
    lead: 'Replace manual handoffs and spreadsheets with software built around your rules. We design, develop and maintain applications for your business.',
    short: 'Bespoke platforms and internal tools',
    film: 'Preparing a custom quote',
    summary:
      'A studio changes a booking from two hours to three. The quote updates from Rs. 1,200 to Rs. 1,800 and goes to a manager for approval.',
    prompt: 'What if your prices change after a customer receives a quote?',
    steps: [
      [
        'Capture the working rules',
        'We walk through recent quotes with your team. Rates, exceptions and approval limits become rules we can test against real examples.',
        'Standard rate',
        'Rs. 600 per hour',
      ],
      [
        'Calculate a version',
        'Each quote stores the rate, duration and adjustments used to calculate its total. Adding an hour creates a new version for review.',
        'Three hours',
        'Rs. 1,800',
      ],
      [
        'Keep approvals attached',
        'Managers see the difference between versions. Once approved, a quote keeps its original terms even when the standard rate changes.',
        'Manager view',
        'Terms recorded',
      ],
    ],
    exception: [
      'Two staff members edit the quote',
      'The second person sees a comparison with the latest version. They can reapply their changes without silently replacing a colleague’s work.',
      'Edit conflict',
      'Compare versions',
    ],
    deliver: [
      'Working prototype and documented business rules with acceptance examples',
      'Application, integrations and tests covering critical tasks and exceptions',
      'Deployment plan, data migration checks and a maintenance handover',
    ],
    faq: [
      [
        'Can you extend our existing software?',
        'We review the architecture, data model and test coverage first. A small integration or a single replacement module may solve the issue.',
      ],
      [
        'How do we estimate a first release?',
        'Together we choose the smallest workflow that creates value, list the dependencies and identify unknowns. We estimate that scope and separate optional features.',
      ],
    ],
    related: [2, 0, 3],
  },
]
