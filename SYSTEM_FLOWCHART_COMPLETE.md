# CasaFinder System Flowchart (COMPLETE & FINAL)
## Complete User Flow (Tenant, Landlord, Admin, Guest)

```
                              ┌─────────┐
                              │  START  │
                              └────┬────┘
                                   │
                                   ▼
                          ┌────────────────┐
                          │  LANDING PAGE  │
                          └────────┬───────┘
                                   │
                                   ▼
                              ╱────────╲
                            ╱            ╲
                          ╱   HAS         ╲      NO
                          ╲   ACCOUNT?    ╱──────────┐
                           ╲              ╱           │
                             ╲──────────╱             │
                                   │ YES              │
                                   │                  │
                                   ▼                  ▼
                          ┌────────────────┐  ┌────────────────┐
                          │  CLICK LOGIN   │  │  CLICK SIGN UP │
                          └────────┬───────┘  └────────┬───────┘
                                   │                   │
                                   │                   │
                 ┌─────────────────┼───────────────────┼─────────────────┐
                 │                 │                   │                 │
                 │                 ▼                   ▼                 │
                 │        ┌────────────────┐   ┌────────────────┐       │
                 │        │  SELECT ROLE:  │   │  SELECT ROLE:  │       │
                 │        │  - Tenant 🎓   │   │  - Tenant 🎓   │       │
                 │        │  - Landlord 🏠 │   │  - Landlord 🏠 │       │
                 │        └────────┬───────┘   └────────┬───────┘       │
                 │                 │                    │                │
                 │                 │          ┌─────────┴────────┐       │
                 │                 │          │                  │       │
                 │                 │          ▼                  ▼       │
                 │                 │   ┌────────────┐    ┌────────────┐ │
                 │                 │   │  TENANT    │    │  LANDLORD  │ │
                 │                 │   │  SIGN UP   │    │  SIGN UP   │ │
                 │                 │   └──────┬─────┘    └──────┬─────┘ │
                 │                 │          │                 │       │
                 │                 │          ▼                 ▼       │
                 │                 │   ╱────────╲          ╱────────╲  │
                 │                 │ ╱            ╲      ╱            ╲ │
                 │                 │╱   EMAIL OR   ╲    ╱   EMAIL OR   ╲│
                 │                 │╲   MOBILE?    ╱    ╲   MOBILE?    ╱│
                 │                 │ ╲            ╱      ╲            ╱ │
                 │                 │   ╲──┬───┬─╱          ╲──┬───┬─╱  │
                 │                 │Email │Mobile      Email │Mobile   │
                 │                 │      │                  │         │
                 │                 │ ┌────┼──────────────────┼───────┐ │
                 │                 │ │    │                  │       │ │
                 │                 │ ▼    ▼                  ▼       ▼ │
                 │                 │┌────────┐┌────────┐┌────────┐┌────────┐
                 │                 ││SEND OTP││DIRECT  ││SEND OTP││DIRECT  │
                 │                 ││  VIA   ││CREATE  ││  VIA   ││CREATE  │
                 │                 ││ EMAIL  ││ACCOUNT ││ EMAIL  ││ACCOUNT │
                 │                 │└───┬────┘└───┬────┘└───┬────┘└───┬────┘
                 │                 │    │         │         │         │
                 │                 │    ▼         │         ▼         │
                 │                 │┌────────┐   │    ┌────────┐     │
                 │                 ││VERIFY  │   │    │VERIFY  │     │
                 │                 ││  OTP   │   │    │  OTP   │     │
                 │                 │└───┬────┘   │    └───┬────┘     │
                 │                 │    │         │        │         │
                 │                 │    └────┬────┘        └────┬────┘
                 │                 │         │                  │
                 │                 │         ▼                  ▼
                 │                 │  ┌──────────────┐   ┌──────────────┐
                 │                 │  │ ONBOARDING:  │   │ ONBOARDING:  │
                 │                 │  │   SLIDE 1    │   │   SLIDE 1    │
                 │                 │  │  - Name      │   │  - Name      │
                 │                 │  │  - Age/Gen   │   │  - Gender    │
                 │                 │  │  - School    │   │  - Business  │
                 │                 │  │  - Mobile    │   │  - Mobile    │
                 │                 │  │  - Avatar    │   │  - Avatar    │
                 │                 │  └──────┬───────┘   │  - Facebook  │
                 │                 │         │           └──────┬───────┘
                 │                 │         ▼                  │
                 │                 │  ┌──────────────┐         ▼
                 │                 │  │ ONBOARDING:  │   ┌──────────────┐
                 │                 │  │   SLIDE 2    │   │ ONBOARDING:  │
                 │                 │  │ - Preference │   │   SLIDE 2    │
                 │                 │  │ - Budget     │   │  - Barangay  │
                 │                 │  │ - Location   │   │  - Permit No │
                 │                 │  │ - Move-in    │   │  - Years Op  │
                 │                 │  │ - Pets       │   └──────┬───────┘
                 │                 │  └──────┬───────┘          │
                 │                 │         │                  │
                 │                 │         ▼                  ▼
                 │                 │  ┌──────────────┐   ┌──────────────┐
                 │                 │  │SAVE PROFILE  │   │SAVE PROFILE  │
                 │                 │  └──────┬───────┘   └──────┬───────┘
                 │                 │         │                  │
                 │                 └─────────┼──────────────────┘
                 │                           │
                 │                           ▼
                 │                      ╱────────╲
                 │                    ╱            ╲
                 │                  ╱   TENANT OR   ╲
                 │                  ╲   LANDLORD?   ╱
                 │                   ╲              ╱
                 │                     ╲──┬───┬───╱
                 │                 Tenant │ Landlord
                 │                        │
                 │       ┌────────────────┼────────────┐
                 │       │                             │
                 │   TENANT FLOW                LANDLORD FLOW
                 │       │                             │
                 │       ▼                             ▼
                 │  ┌──────────────┐         ┌──────────────┐
                 │  │   TENANT     │         │   LANDLORD   │
                 │  │ DASHBOARD    │         │ DASHBOARD    │
                 │  │  (Browse)    │         │  (Manage)    │
                 │  └──────┬───────┘         └──────┬───────┘
                 │         │                        │
                 │    ┌────┼─────────┐             ▼
                 │    │    │         │        ╱────────╲
                 │    ▼    ▼         ▼      ╱            ╲  NO
                 │┌──────┐┌──────┐┌──────┐╱   ACCOUNT     ╲───────┐
                 ││SEARCH││FILTER││  AI  │╲   APPROVED?    ╱       │
                 ││      ││      ││MATCH │ ╲              ╱        │
                 │└──┬───┘└──┬───┘└──┬───┘   ╲──────────╱          │
                 │   │       │      │             │ YES             │
                 │   └───────┼──────┘             │                 │
                 │           │                    │                 ▼
                 │           ▼                    │       ┌────────────────┐
                 │  ┌────────────────┐            │       │  WAIT FOR      │
                 │  │  VIEW          │            │       │  ADMIN         │
                 │  │  PROPERTY LIST │            │       │  APPROVAL      │
                 │  └────────┬───────┘            │       └────────┬───────┘
                 │           │                    │                │
                 │           ▼                    │                ▼
                 │  ┌────────────────┐            │       ┌────────────────┐
                 │  │  CLICK         │            │       │  CANNOT POST   │
                 │  │  PROPERTY CARD │            │       │  LISTINGS YET  │
                 │  └────────┬───────┘            │       └────────────────┘
                 │           │                    │
                 │           ▼                    ▼
                 │  ┌────────────────┐    ┌────────────────┐
                 │  │  PROPERTY      │    │  CLICK         │
                 │  │  MODAL OPENS   │    │  POST HOUSING  │
                 │  └────────┬───────┘    └────────┬───────┘
                 │           │                     │
                 │  ┌────────┼─────────┐          ▼
                 │  │        │         │   ┌────────────────┐
                 │  ▼        ▼         ▼   │  FILL FORM:    │
                 │┌────────┐┌────────┐┌────────┐ - Title   │
                 ││DETAILS ││SCHOOLS ││OWNER & │ - Price   │
                 ││  TAB   ││  TAB   ││SMS TAB │ - Type    │
                 │└───┬────┘└───┬────┘└───┬────┘ - Beds    │
                 │    │         │         │      - Address  │
                 │    └─────────┼─────────┘      - Barangay │
                 │              │                - Amenities│
                 │              ▼                - Photos   │
                 │     ┌────────────────┐        - Map Loc │
                 │     │  REVIEWS TAB   │        └─────┬───┘
                 │     └────────┬───────┘              │
                 │              │                      ▼
                 │              ▼             ┌────────────────┐
                 │         ╱────────╲         │  SUBMIT        │
                 │       ╱            ╲    NO │  LISTING       │
                 │     ╱   WANT TO     ╲─────┐└────────┬───────┘
                 │     ╲   CONTACT?    ╱     │         │
                 │      ╲              ╱      │         ▼
                 │        ╲──────────╱        │    ╱────────╲
                 │              │ YES         │  ╱            ╲
                 │              │             │╱   IS USER     ╲
                 │              ▼             │╲   ADMIN?      ╱
                 │     ┌────────────────┐    │ ╲              ╱
                 │     │  SELECT        │    │   ╲──────────╱
                 │     │  TEMPLATE      │    │    │      │
                 │     └────────┬───────┘    │Admin│      │Landlord
                 │              │            │    │      │
                 │              ▼            │    ▼      ▼
                 │     ┌────────────────┐   │┌────────┐┌────────┐
                 │     │  CHOOSE:       │   ││  AUTO  ││PENDING │
                 │     │  - SMS         │   ││APPROVE ││ ADMIN  │
                 │     │  - Messenger   │   ││        ││ REVIEW │
                 │     │  - Call        │   │└───┬────┘└───┬────┘
                 │     └────────┬───────┘   │    │         │
                 │              │           │    │         ▼
                 │              │           │    │  ┌──────────────┐
                 │              │           │    │  │  WAIT FOR    │
                 │              │           │    │  │  ADMIN       │
                 │              │           │    │  │  APPROVAL    │
                 │              │           │    │  └──────┬───────┘
                 │              │           │    │         │
                 │              │           │    └─────┬───┘
                 │              │           │          │
                 │              └───────────┘          ▼
                 │                     │      ┌────────────────┐
                 │                     │      │  LISTING       │
                 │                     ▼      │  POSTED!       │
                 │                ╱────────╲  └────────┬───────┘
                 │              ╱            ╲         │
                 │            ╱   DID YOU     ╲   NO   ▼
                 │            ╲   STAY THERE? ╱──────┐╱────────╲
                 │             ╲              ╱       │╲  WANT TO ╲
                 │               ╲──────────╱         │ ╲ MANAGE? ╱
                 │                     │ YES          │  ╲       ╱
                 │                     │              │   ╲─────╱
                 │                     ▼              │     │YES
                 │            ┌────────────────┐      │     │
                 │            │  LEAVE REVIEW: │      │     ▼
                 │            │  - Rate 1-5    │      │┌──────────┐
                 │            │  - Comment     │      ││  VIEW MY │
                 │            └────────┬───────┘      ││ LISTINGS │
                 │                     │              │└─────┬────┘
                 │                     ▼              │      │
                 │            ┌────────────────┐      │      ▼
                 │            │  SUBMIT        │      │ ╱────────╲
                 │            │  REVIEW        │      │╱  EDIT OR ╲
                 │            └────────┬───────┘      │╲  DELETE? ╱
                 │                     │              │ ╲        ╱
                 │                     │              │  ╲──────╱
                 │                     │              │   │  │
                 │                     │              │NO │  │YES
                 │                     │              │   │  │
                 │                     └──────────────┘   │  ▼
                 │                            │           │┌──────┐
                 │                            │           ││ EDIT │
                 │                            │           ││  OR  │
                 │                            │           ││DELETE│
                 │                            │           │└──┬───┘
                 │                            │           │   │
                 │                            ▼           │   │
                 │                   ┌────────────────┐  │   │
                 │                   │  CONTINUE      │  │   │
                 │                   │  BROWSING/     │◄─┴───┘
                 │                   │  MANAGING      │
                 │                   └────────┬───────┘
                 │                            │
                 └────────────────────────────┘
                                              │
                              ┌───────────────┼───────────────┐
                              │               │               │
                              ▼               ▼               ▼
                     ┌────────────────┐ ╱────────╲    ┌────────────────┐
                     │  CONTINUE AS   │╱  LOGIN AS ╲   │  CONTINUE AS   │
                     │     GUEST      │╲   ADMIN?  ╱   │     GUEST      │
                     │  (Browse only) │ ╲          ╱    │  (Browse only) │
                     └────────┬───────┘   ╲──────╱     └────────┬───────┘
                              │            │      │              │
                              │        YES │      │ NO           │
                              │            │      │              │
                              │            ▼      └──────────────┘
                              │   ┌────────────────┐      │
                              │   │  ENTER ADMIN:  │      │
                              │   │  - Username    │      │
                              │   │  - Password    │      │
                              │   └────────┬───────┘      │
                              │            │              │
                              │            ▼              │
                              │   ┌────────────────┐      │
                              │   │  ADMIN LOGIN   │      │
                              │   └────────┬───────┘      │
                              │            │              │
                              │            └──────────┐   │
                              │                       │   │
                              │  [SEE ADMIN FLOW      │   │
                              │   SECTION BELOW]      │   │
                              │                       │   │
                              └───────────┬───────────┘   │
                                          │               │
                                          └───────┬───────┘
                                                  │
═══════════════════════════════════════════════════════════════════════════════
                                      GUEST FLOW
═══════════════════════════════════════════════════════════════════════════════
                                                  │
                                                  ▼
                                         ┌────────────────┐
                                         │  GUEST         │
                                         │  DASHBOARD     │
                                         │  (Browse Only) │
                                         └────────┬───────┘
                                                  │
                                      ┌───────────┼──────────┐
                                      │           │          │
                                      ▼           ▼          ▼
                                 ┌────────┐ ┌────────┐ ┌────────┐
                                 │ SEARCH │ │ FILTER │ │  MAP   │
                                 │        │ │        │ │  VIEW  │
                                 └───┬────┘ └───┬────┘ └───┬────┘
                                     │          │          │
                                     └──────────┼──────────┘
                                                │
                                                ▼
                                       ┌────────────────┐
                                       │  VIEW          │
                                       │  PROPERTY LIST │
                                       └────────┬───────┘
                                                │
                                                ▼
                                       ┌────────────────┐
                                       │  CLICK         │
                                       │  PROPERTY CARD │
                                       └────────┬───────┘
                                                │
                                                ▼
                                       ┌────────────────┐
                                       │  PROPERTY      │
                                       │  MODAL OPENS   │
                                       └────────┬───────┘
                                                │
                                    ┌───────────┼──────────┐
                                    │           │          │
                                    ▼           ▼          ▼
                               ┌────────┐ ┌────────┐ ┌────────┐
                               │DETAILS │ │SCHOOLS │ │REVIEWS │
                               │  TAB   │ │  TAB   │ │  TAB   │
                               └───┬────┘ └───┬────┘ └───┬────┘
                                   │          │          │
                                   └──────────┼──────────┘
                                              │
                                              ▼
                                         ╱────────╲
                                       ╱            ╲
                                     ╱   WANT TO     ╲      NO
                                     ╲   CONTACT?    ╱──────────┐
                                      ╲              ╱           │
                                        ╲──────────╱             │
                                              │ YES              │
                                              │                  │
                                              ▼                  │
                                     ┌────────────────┐          │
                                     │  SHOW MESSAGE: │          │
                                     │  "Please sign  │          │
                                     │  up to contact │          │
                                     │  landlord"     │          │
                                     └────────┬───────┘          │
                                              │                  │
                                              ▼                  │
                                         ╱────────╲              │
                                       ╱            ╲      NO    │
                                     ╱   WANT TO     ╲──────────┤
                                     ╲   SIGN UP?    ╱          │
                                      ╲              ╱           │
                                        ╲──────────╱             │
                                              │ YES              │
                                              │                  │
                                              ▼                  │
                                     ┌────────────────┐          │
                                     │  GO TO SIGN UP │          │
                                     │  PAGE          │          │
                                     └────────┬───────┘          │
                                              │                  │
                                              └──────────────────┘
                                                       │
                                                       ▼
                                              ┌────────────────┐
                                              │  CONTINUE      │
                                              │  BROWSING      │
                                              └────────┬───────┘
                                                       │
                                                       ▼
                                                  ╱────────╲
                                                ╱            ╲      YES
                                              ╱   EXIT SITE? ╱──────────┐
                                              ╲               ╱          │
                                               ╲            ╱           │
                                                 ╲────────╱             │
                                                       │ NO             │
                                                       │                │
                                                       └────┐           │
                                                            │           ▼
                                                            │      ┌─────────┐
                                                            │      │   END   │
                                                            │      └─────────┘
                                                            │
                                                            └───────────────┐
                                                                            │
═══════════════════════════════════════════════════════════════════════════════
                                      ADMIN FLOW
═══════════════════════════════════════════════════════════════════════════════
                                                                            │
                                                                            ▼
                                                                   ┌────────────────┐
                                                                   │  ADMIN         │
                                                                   │  DASHBOARD     │
                                                                   └────────┬───────┘
                                                                            │
                                                            ┌───────────────┼──────────────┐
                                                            │               │              │
                                                            ▼               ▼              ▼
                                                   ┌────────────┐  ┌────────────┐  ┌────────────┐
                                                   │  PENDING   │  │  MANAGE    │  │  MANAGE    │
                                                   │  LANDLORD  │  │  USERS     │  │  LISTINGS  │
                                                   │  APPROVALS │  │  ACCOUNTS  │  │  & REPORTS │
                                                   └──────┬─────┘  └──────┬─────┘  └──────┬─────┘
                                                          │               │               │
                                                          ▼               ▼               ▼
                                                 ┌────────────────┐ ┌────────────┐ ┌────────────┐
                                                 │  VIEW PENDING  │ │  VIEW ALL  │ │  VIEW ALL  │
                                                 │  LANDLORDS     │ │  USERS     │ │  LISTINGS  │
                                                 └────────┬───────┘ └──────┬─────┘ └──────┬─────┘
                                                          │                │              │
                                                          ▼                ▼              ▼
                                                     ╱────────╲       ╱────────╲     ╱────────╲
                                                   ╱            ╲   ╱            ╲ ╱            ╲
                                                 ╱   APPROVE OR  ╲ ╱   SELECT     ╲╱   SELECT    ╲
                                                 ╲   REJECT?     ╱ ╲   ACTION?    ╱╲   ACTION?   ╱
                                                  ╲              ╱   ╲            ╱  ╲            ╱
                                                    ╲──┬───┬───╱       ╲──┬───┬─╱      ╲──┬───┬─╱
                                                Approve│ Reject   Ban │View│Delete  Delete│Hide│View
                                                       │   │           │   │   │          │   │   │
                                                       ▼   ▼           ▼   ▼   ▼          ▼   ▼   ▼
                                              ┌──────────┐┌──────────┐┌───────────┐  ┌───────────────┐
                                              │ LANDLORD ││  SEND    ││  UPDATE   │  │  UPDATE       │
                                              │  STATUS: ││  REJECT  ││  USER     │  │  LISTING      │
                                              │ APPROVED ││  EMAIL   ││  STATUS/  │  │  STATUS       │
                                              └────┬─────┘└────┬─────┘│  DELETE   │  └───────┬───────┘
                                                   │           │      └─────┬─────┘          │
                                                   │           │            │                │
                                                   └───────────┼────────────┼────────────────┘
                                                               │            │
                                                               ▼            ▼
                                                        ┌────────────────────────┐
                                                        │  NOTIFICATION SENT     │
                                                        │  (Email/SMS/In-App)    │
                                                        └────────────┬───────────┘
                                                                     │
                                                                     ▼
                                                            ┌────────────────┐
                                                            │  RETURN TO     │
                                                            │  ADMIN         │
                                                            │  DASHBOARD     │
                                                            └────────┬───────┘
                                                                     │
                                                                     ▼
                                                                ╱────────╲
                                                              ╱            ╲      YES
                                                            ╱   CONTINUE    ╲─────────┐
                                                            ╲   MANAGING?   ╱         │
                                                             ╲              ╱          │
                                                               ╲──────────╱            │
                                                                     │ NO              │
                                                                     │                 │
                                                                     ▼                 │
                                                                ╱────────╲             │
                                                              ╱            ╲      YES  │
                                                            ╱   LOGOUT?    ╲──────────┤
                                                            ╲               ╱          │
                                                             ╲             ╱           │
                                                               ╲─────────╱             │
                                                                     │ NO              │
                                                                     │                 │
                                                                     └─────┐           │
                                                                           │           ▼
                                                                           │      ┌─────────┐
                                                                           │      │  LOGOUT │
                                                                           │      └────┬────┘
                                                                           │           │
                                                                           │           ▼
                                                                           │      ┌─────────┐
                                                                           └─────>│   END   │
                                                                                  └─────────┘
```

## COMPLETE SYSTEM OVERVIEW:

### 1. **LOGIN PAGE:**
- ✅ **Role Selector Tabs:** Tenant 🎓 or Landlord 🏠
- ✅ **Continue as Guest** button (Browse only)
- ✅ **Log In for Admin** link (separate admin login)
- Login with: Username, Email, or Mobile

### 2. **SIGN UP PAGE:**
- ✅ **Role Selector Tabs:** Tenant 🎓 or Landlord 🏠
- ✅ **Continue as Guest** button (Browse only)
- Email → OTP verification required
- Mobile → DIRECT account creation (NO OTP)

### 3. **ADMIN LOGIN:**
- ✅ Separate "Log In for Admin" link
- Admin does NOT sign up
- Username + Password only

### 4. **GUEST MODE:**
- Available from BOTH Login and Sign Up pages
- "Continue as Guest" button
- **CAN:** Browse, Search, Filter, Map View, View details/reviews
- **CANNOT:** Contact landlords, Leave reviews, Post listings, AI Match, Favorites

### 5. **LANDLORD APPROVAL:**
- Landlord accounts start as **PENDING**
- Must wait for admin approval
- **CANNOT POST** until approved
- Security enforced on post/edit functions

### 6. **USER ROLES:**
- **Tenant (Student):** Browse, search, contact, review
- **Landlord:** Post/manage listings (after approval)
- **Admin:** Approve landlords, manage users/listings
- **Guest:** Browse only (limited access)

## SECURITY CHECKPOINTS:
1. ✅ **Sign Up** → OTP for email, direct for mobile
2. ✅ **Landlord Approval** → Admin approval required
3. ✅ **Post Property** → Approved landlord only
4. ✅ **Edit Property** → Approved landlord only
5. ✅ **Admin Actions** → Admin role only
