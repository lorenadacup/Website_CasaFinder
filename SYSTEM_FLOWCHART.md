# CasaFinder System Flowchart
## Complete User Flow (Tenant, Landlord, Admin)

```
                              ┌─────────────────┐
                              │  Visit Website  │
                              └────────┬────────┘
                                       │
                                       ▼
                              ┌─────────────────┐
                              │   Landing Page  │
                              └────────┬────────┘
                                       │
                                       ▼
                              ╱─────────────────╲
                             ╱   Have Account?   ╲
                            ╱                     ╲
                           ╱───────────────────────╲
                          /           │             \
                         /            │              \
                       YES            │              NO
                        │             │               │
                        ▼             ▼               ▼
                ┌──────────────┐  ┌──────────┐  ┌──────────────┐
                │   Log In     │  │  Browse  │  │   Sign Up    │
                │   (Choose    │  │    as    │  │   (Choose    │
                │    Role)     │  │  Guest   │  │    Role)     │
                └──────┬───────┘  └────┬─────┘  └──────┬───────┘
                       │               │                │
           ┌───────────┼───────────┐   │                │
           │           │           │   │                │
           ▼           ▼           ▼   │                ▼
    ┌──────────┐ ┌──────────┐ ┌──────────┐    ╱─────────────────╲
    │  Tenant  │ │ Landlord │ │  Admin   │   ╱   Email or Phone?  ╲
    │  Login   │ │  Login   │ │  Login   │  ╱                      ╲
    └────┬─────┘ └────┬─────┘ └────┬─────┘ ╱────────────────────────╲
         │            │            │      /            │               \
         │            │            │    EMAIL          │             PHONE
         │            │            │      │            │               │
         │            │            │      ▼            ▼               ▼
         │            │            │  ┌─────────┐ ┌─────────┐  ┌─────────┐
         │            │            │  │  Enter  │ │  Skip   │  │  Enter  │
         │            │            │  │   OTP   │ │   OTP   │  │ Details │
         │            │            │  └────┬────┘ └────┬────┘  └────┬────┘
         │            │            │       │           │            │
         │            │            │       └───────────┼────────────┘
         │            │            │                   │
         │            │            │                   ▼
         │            │            │            ┌─────────────┐
         │            │            │            │   Account   │
         │            │            │            │   Created   │
         │            │            │            └──────┬──────┘
         │            │            │                   │
         └────────────┼────────────┼───────────────────┘
                      │            │
         ┌────────────┘            └────────────┐
         │                                      │
         ▼                                      ▼
    [TENANT FLOW]                          [ADMIN FLOW]
         │                                      │
         ▼                                      ▼
┌──────────────────┐                   ┌──────────────────┐
│  Tenant Dashboard│                   │  Admin Dashboard │
│   - Browse       │                   │   - View Stats   │
│   - Search       │                   │   - Pending      │
│   - Filter       │                   │   - Users        │
│   - Map View     │                   └────────┬─────────┘
└────────┬─────────┘                            │
         │                                      ▼
         ▼                              ╱─────────────────╲
╱─────────────────╲                   ╱   Select Action?  ╲
╱  Found Property? ╲                 ╱                     ╲
╱                   ╲               ╱───────────────────────╲
╲───────────────────/              /      │      │      │     \
        │                         /       │      │      │      \
    YES │ NO                  PENDING  USERS  LISTINGS REPORTS
        │  │                     │       │      │      │
        ▼  │                     ▼       ▼      ▼      ▼
┌──────────────┐  │        ┌─────────┐ ┌──────────┐ ┌──────────┐
│ View Details │  │        │ Pending │ │  Manage  │ │  Manage  │
│  - Photos    │  │        │Landlord │ │  Users   │ │ Listings │
│  - Location  │  │        │Approvals│ │ Accounts │ │ & Posts  │
│  - Amenities │  │        └────┬────┘ └────┬─────┘ └────┬─────┘
│  - Reviews   │  │             │           │            │
└──────┬───────┘  │             ▼           ▼            ▼
       │          │     ╱──────────────╲ ┌──────────┐ ┌──────────┐
       ▼          │    ╱   Approve or   ╲│  View    │ │  View    │
╱─────────────╲   │   ╱     Reject?     ╲│  User    │ │ Property │
╱   Interested? ╲ │  ╱                   ╲│ Details │ │ Details  │
╱                ╲│ ╱─────────────────────╲└────┬────┘ └────┬────┘
╲────────────────/  │          │            │    │           │
  YES │ NO          │     APPROVE  REJECT    │    ▼           ▼
      │  │          │          │      │      │ ╱──────────╲ ╱──────────╲
      ▼  └──────────┘          ▼      ▼      │╱  Actions?  ╲╱  Actions? ╲
┌──────────────┐        ┌──────────┐┌──────────┐╱────────────╲╱───────────╲
│    Contact   │        │ Landlord ││ Send   │/   │   │   │  \ │   │   │  \
│   Landlord   │        │  Status: ││ Reject │   BAN DELETE VIEW  DELETE HIDE VIEW
│  - View SMS  │        │ Approved ││ Email  │    │   │   │      │   │   │
│  - Copy Msg  │        └──────────┘└────────┘    ▼   ▼   ▼      ▼   ▼   ▼
│  - Send Text │                             ┌──────────────┐ ┌──────────────┐
└──────┬───────┘                             │   Update     │ │   Update     │
       │                                     │    User      │ │   Listing    │
       ▼                                     │   Status     │ │   Status     │
╱─────────────╲                              └──────────────┘ └──────────────┘
╱  Visited or   ╲                                    │                │
╱   Rented?     ╲                                    ▼                ▼
╲───────────────/                              ┌──────────────────────────┐
  YES │ NO                                     │  Return to Dashboard     │
      │  │                                     └──────────────────────────┘
      ▼  └──────────────┐
┌──────────────┐        │
│ Leave Review │        │
│  - Rating    │        │
│  - Comment   │        │
│  - Photos    │        │
└──────┬───────┘        │
       │                │
       └────────────────┘
              │
              ▼
    ┌──────────────────┐
    │ Continue Browsing│
    │  or Log Out      │
    └──────────────────┘


═══════════════════════════════════════════════════════════════════════════


         [LANDLORD FLOW]
                │
                ▼
        ┌──────────────────┐
        │ Landlord Sign Up │
        └────────┬───────────┘
                 │
                 ▼
        ╱─────────────────╲
       ╱   Email or Phone?  ╲
      ╱                      ╲
     ╱────────────────────────╲
    /            │              \
  EMAIL          │            PHONE
    │            │              │
    ▼            ▼              ▼
┌─────────┐ ┌─────────┐  ┌─────────┐
│  Enter  │ │  Skip   │  │  Enter  │
│   OTP   │ │   OTP   │  │ Details │
└────┬────┘ └────┬────┘  └────┬────┘
     │           │            │
     └───────────┼────────────┘
                 │
                 ▼
         ┌──────────────┐
         │   Account    │
         │   Created    │
         │   Status:    │
         │   PENDING    │
         └──────┬───────┘
                │
                ▼
        ╱─────────────────╲
       ╱   Wait for Admin   ╲
      ╱      Approval       ╲
     ╱                       ╲
    ╱─────────────────────────╲
   /            │               \
  /             │                \
REJECTED        │              APPROVED
  │             │                │
  ▼             ▼                ▼
┌──────────┐ ┌──────────┐  ┌──────────────┐
│ Receive  │ │  Pending │  │   Account    │
│ Reject   │ │  Status  │  │   Status:    │
│  Email   │ │  Cannot  │  │   APPROVED   │
└────┬─────┘ │   Post   │  └──────┬───────┘
     │       └──────────┘         │
     │                            ▼
     │                    ┌──────────────────┐
     │                    │ Landlord Dashboard│
     │                    │   - My Listings  │
     │                    │   - Add Property │
     │                    │   - View Stats   │
     │                    └────────┬─────────┘
     │                             │
     │                             ▼
     │                    ╱─────────────────╲
     │                   ╱   Choose Action?  ╲
     │                  ╱                     ╲
     │                 ╱───────────────────────╲
     │                /      │      │      │     \
     │               /       │      │      │      \
     │          ADD NEW    VIEW   EDIT   DELETE
     │               │       │      │      │
     │               ▼       ▼      ▼      ▼
     │        ┌──────────┐ ┌──────────┐ ┌──────────┐
     │        │  Create  │ │  View    │ │  Edit    │
     │        │ Property │ │ Listing  │ │ Listing  │
     │        │  Form    │ │ Details  │ │  Form    │
     │        └────┬─────┘ └────┬─────┘ └────┬─────┘
     │             │            │            │
     │             ▼            ▼            ▼
     │      ┌─────────────────────────────────┐
     │      │       Fill Property Info        │
     │      │   - Type (Boarding/Apartment)   │
     │      │   - Price & Amenities           │
     │      │   - Location & Address          │
     │      │   - Photos (4-10 images)        │
     │      │   - Contact Info                │
     │      └────────────┬────────────────────┘
     │                   │
     │                   ▼
     │            ╱─────────────╲
     │           ╱  Validation   ╲
     │          ╱     Passed?     ╲
     │         ╱                   ╲
     │        ╱─────────────────────╲
     │       /           │            \
     │      /            │             \
     │    YES            │             NO
     │     │             │              │
     │     ▼             ▼              ▼
     │ ┌──────────┐ ┌──────────┐  ┌──────────┐
     │ │  Submit  │ │  Show    │  │   Show   │
     │ │ Property │ │  Error   │  │  Error   │
     │ │    to    │ │ Message  │  │ Message  │
     │ │ Database │ └────┬─────┘  └────┬─────┘
     │ └────┬─────┘      │             │
     │      │            └─────────────┘
     │      ▼
     │ ┌──────────────┐
     │ │  Property    │
     │ │   Posted     │
     │ │  Successfully│
     │ └──────┬───────┘
     │        │
     │        ▼
     │ ┌──────────────────┐
     │ │  View Reviews    │
     │ │   & Messages     │
     │ │  from Tenants    │
     │ └──────┬───────────┘
     │        │
     └────────┼────────────┐
              │            │
              ▼            ▼
      ┌──────────────┐ ┌──────────────┐
      │   Continue   │ │   Log Out    │
      │   Managing   │ └──────────────┘
      └──────────────┘


═══════════════════════════════════════════════════════════════════════════

LEGEND:
  ┌──────────┐
  │ PROCESS  │  = Action or Page
  └──────────┘

  ╱───────────╲
 ╱  DECISION   ╲ = Decision Point
╱               ╲
╲───────────────/

  │
  ▼              = Flow Direction

═══════════════════════════════════════════════════════════════════════════

## Key Decision Points:

**Tenant Flow:**
- Account required? → Browse as Guest or Sign Up/Login
- Found property? → View details or continue searching
- Interested? → Contact landlord or keep browsing
- Visited/Rented? → Leave review or exit

**Landlord Flow:**
- Email or Phone signup? → OTP verification or skip
- Admin approval? → Wait for approval or get rejected
- Choose action? → Add/View/Edit/Delete listings
- Validation passed? → Submit property or fix errors

**Admin Flow:**
- Select action? → Pending approvals / Users / Listings / Reports
- Approve or Reject? → Approve landlord or send rejection
- User actions? → Ban / Delete / View profile
- Listing actions? → Delete / Hide / View details

## Security Checkpoints:
1. **Sign Up** → Account creation + OTP (email only)
2. **Landlord Approval** → Admin must approve before posting
3. **Post Property** → Must be approved landlord (security enforced)
4. **Edit Property** → Must be approved landlord (security enforced)
5. **Admin Actions** → Only admin role can access admin panel
```
