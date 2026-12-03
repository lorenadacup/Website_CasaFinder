# CasaFinder System Flowchart (FINAL CORRECTED)
## Complete User Flow (Student, Landlord, Admin, Guest)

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
                 │                 │                   │                 │
                 ▼                 ▼                   ▼                 ▼
        ┌────────────────┐    ╱────────╲      ┌────────────────┐ ┌────────────────┐
        │  CONTINUE AS   │  ╱            ╲    │  SELECT ROLE:  │ │  CONTINUE AS   │
        │     GUEST      │╱   LOGIN AS    ╲   │  - Tenant      │ │     GUEST      │
        │  (Browse only) │╲   ADMIN?      ╱   │  - Landlord    │ │  (Browse only) │
        └────────┬───────┘ ╲              ╱    └────────┬───────┘ └────────┬───────┘
                 │            ╲──────────╱               │                 │
                 │             │      │                  │                 │
                 │         YES │      │ NO               ▼                 │
                 │             │      │             ╱────────╲             │
                 │             │      │           ╱            ╲            │
                 │             │      │         ╱   TENANT OR   ╲           │
                 │             │      │         ╲   LANDLORD?   ╱           │
                 │             │      │          ╲              ╱            │
                 │             │      │            ╲──┬───┬───╱             │
                 │             │      │        Tenant │ Landlord            │
                 │             │      │               │                     │
                 │             ▼      │               │                     │
                 │    ┌────────────────┐              │                     │
                 │    │  ENTER ADMIN:  │              │                     │
                 │    │  - Username    │              │                     │
                 │    │  - Password    │              │                     │
                 │    └────────┬───────┘              │                     │
                 │             │                      │                     │
                 │             │      ┌───────────────┼────────────────┐    │
                 │             │      │               │                │    │
                 │             │      │ TENANT        │          LANDLORD   │
                 │             │      │               │                │    │
                 │             │      ▼               ▼                ▼    │
                 │             │ ┌────────────┐ ┌────────────┐ ┌────────────┐
                 │             │ │  ENTER:    │ │  ENTER:    │ │  ENTER:    │
                 │             │ │ - Username │ │ - Username │ │ - Username │
                 │             │ │ - Password │ │ -Email/Mob │ │ -Email/Mob │
                 │             │ └──────┬─────┘ │ - Password │ │ - Password │
                 │             │        │       └──────┬─────┘ └──────┬─────┘
                 │             │        │              │              │
                 │             │        │              ▼              ▼
                 │             │        │         ╱────────╲     ╱────────╲
                 │             │        │       ╱            ╲ ╱            ╲
                 │             │        │     ╱   EMAIL OR    ╱   EMAIL OR  ╲
                 │             │        │     ╲   MOBILE?     ╲   MOBILE?   ╱
                 │             │        │      ╲             ╱ ╲           ╱
                 │             │        │        ╲───┬───┬─╱     ╲──┬──┬─╱
                 │             │        │     Email │ Mobile  Email│Mobile
                 │             │        │           │              │
                 │             │        │  ┌────────┼──────────────┼───────┐
                 │             │        │  │        │              │       │
                 │             │        │  ▼        ▼              ▼       ▼
                 │             │        │┌────────┐┌────────┐┌────────┐┌────────┐
                 │             │        ││SEND OTP││DIRECT  ││SEND OTP││DIRECT  │
                 │             │        ││  VIA   ││CREATE  ││  VIA   ││CREATE  │
                 │             │        ││ EMAIL  ││ACCOUNT ││ EMAIL  ││ACCOUNT │
                 │             │        │└───┬────┘└───┬────┘└───┬────┘└───┬────┘
                 │             │        │    │         │         │         │
                 │             │        │    ▼         │         ▼         │
                 │             │        │┌────────┐   │    ┌────────┐     │
                 │             │        ││VERIFY  │   │    │VERIFY  │     │
                 │             │        ││  OTP   │   │    │  OTP   │     │
                 │             │        │└───┬────┘   │    └───┬────┘     │
                 │             │        │    │         │        │         │
                 │             │        │    └────┬────┘        └────┬────┘
                 │             │        │         │                  │
                 │             │        │         ▼                  ▼
                 │             │        │  ┌──────────────┐   ┌──────────────┐
                 │             │        │  │ ONBOARDING:  │   │ ONBOARDING:  │
                 │             │        │  │   SLIDE 1    │   │   SLIDE 1    │
                 │             │        │  │  - Name      │   │  - Name      │
                 │             │        │  │  - Age/Gen   │   │  - Gender    │
                 │             │        │  │  - School    │   │  - Business  │
                 │             │        │  │  - Mobile    │   │  - Mobile    │
                 │             │        │  │  - Avatar    │   │  - Avatar    │
                 │             │        │  └──────┬───────┘   │  - Facebook  │
                 │             │        │         │           └──────┬───────┘
                 │             │        │         ▼                  │
                 │             │        │  ┌──────────────┐         ▼
                 │             │        │  │ ONBOARDING:  │   ┌──────────────┐
                 │             │        │  │   SLIDE 2    │   │ ONBOARDING:  │
                 │             │        │  │ - Preference │   │   SLIDE 2    │
                 │             │        │  │ - Budget     │   │  - Barangay  │
                 │             │        │  │ - Location   │   │  - Permit No │
                 │             │        │  │ - Move-in    │   │  - Years Op  │
                 │             │        │  │ - Pets       │   └──────┬───────┘
                 │             │        │  └──────┬───────┘          │
                 │             │        │         │                  │
                 │             │        │         ▼                  ▼
                 │             │        │  ┌──────────────┐   ┌──────────────┐
                 │             │        │  │SAVE PROFILE  │   │SAVE PROFILE  │
                 │             │        │  └──────┬───────┘   └──────┬───────┘
                 │             │        │         │                  │
                 │             │        └─────────┼──────────────────┘
                 │             │                  │
                 │             │                  ▼
                 │             │             ╱────────╲
                 │             │           ╱            ╲
                 │             │         ╱   TENANT OR   ╲
                 │             │         ╲   LANDLORD?   ╱
                 │             │          ╲              ╱
                 │             │            ╲──┬───┬───╱
                 │             │        Tenant │ Landlord
                 │             │               │
                 │             │  ┌────────────┼────────────┐
                 │             │  │                         │
                 │             │TENANT FLOW          LANDLORD FLOW
                 │             │  │                         │
                 │             │  ▼                         ▼
                 │             │┌──────────────┐   ┌──────────────┐
                 │             ││   MAIN       │   │   MAIN       │
                 │             ││ DASHBOARD    │   │ DASHBOARD    │
                 │             ││  (Browse)    │   │  (Manage)    │
                 │             │└──────┬───────┘   └──────┬───────┘
                 │             │       │                  │
                 │             │  ┌────┼─────────┐       ▼
                 │             │  │    │         │  ╱────────╲
                 │             │  ▼    ▼         ▼╱            ╲  NO
                 │             │┌──────┐┌──────┐┌──────┐  ACCOUNT  ╲───────┐
                 │             ││SEARCH││FILTER││  AI  │╲  APPROVED? ╱       │
                 │             ││      ││      ││MATCH │ ╲          ╱        │
                 │             │└──┬───┘└──┬───┘└──┬───┘   ╲──────╱          │
                 │             │   │       │      │            │ YES          │
                 │             │   └───────┼──────┘            │              │
                 │             │           │                   │              ▼
                 │             │           ▼                   │    ┌────────────────┐
                 │             │  ┌────────────────┐           │    │  WAIT FOR      │
                 │             │  │  VIEW          │           │    │  ADMIN         │
                 │             │  │  PROPERTY LIST │           │    │  APPROVAL      │
                 │             │  └────────┬───────┘           │    └────────┬───────┘
                 │             │           │                   │             │
                 │             │           ▼                   │             ▼
                 │             │  ┌────────────────┐           │    ┌────────────────┐
                 │             │  │  CLICK         │           │    │  CANNOT POST   │
                 │             │  │  PROPERTY CARD │           │    │  LISTINGS YET  │
                 │             │  └────────┬───────┘           │    └────────────────┘
                 │             │           │                   │
                 │             │           ▼                   ▼
                 │             │  ┌────────────────┐   ┌────────────────┐
                 │             │  │  PROPERTY      │   │  CLICK         │
                 │             │  │  MODAL OPENS   │   │  POST HOUSING  │
                 │             │  └────────┬───────┘   └────────┬───────┘
                 │             │           │                    │
                 │             │  ┌────────┼─────────┐         ▼
                 │             │  │        │         │  ┌────────────────┐
                 │             │  ▼        ▼         ▼  │  FILL FORM:    │
                 │             │┌────────┐┌────────┐┌────────┐ - Title   │
                 │             ││DETAILS ││SCHOOLS ││OWNER & │ - Price   │
                 │             ││  TAB   ││  TAB   ││SMS TAB │ - Type    │
                 │             │└───┬────┘└───┬────┘└───┬────┘ - Beds    │
                 │             │    │         │         │      - Address  │
                 │             │    └─────────┼─────────┘      - Barangay │
                 │             │              │                - Amenities│
                 │             │              ▼                - Photos   │
                 │             │     ┌────────────────┐        - Map Loc │
                 │             │     │  REVIEWS TAB   │        └─────┬───┘
                 │             │     └────────┬───────┘              │
                 │             │              │                      ▼
                 │             │              ▼             ┌────────────────┐
                 │             │         ╱────────╲         │  SUBMIT        │
                 │             │       ╱            ╲    NO │  LISTING       │
                 │             │     ╱   WANT TO     ╲─────┐└────────┬───────┘
                 │             │     ╲   CONTACT?    ╱     │         │
                 │             │      ╲              ╱      │         ▼
                 │             │        ╲──────────╱        │    ╱────────╲
                 │             │              │ YES         │  ╱            ╲
                 │             │              │             │╱   IS USER     ╲
                 │             │              ▼             │╲   ADMIN?      ╱
                 │             │     ┌────────────────┐    │ ╲              ╱
                 │             │     │  SELECT        │    │   ╲──────────╱
                 │             │     │  TEMPLATE      │    │    │      │
                 │             │     └────────┬───────┘    │Admin│      │Landlord
                 │             │              │            │    │      │
                 │             │              ▼            │    ▼      ▼
                 │             │     ┌────────────────┐   │┌────────┐┌────────┐
                 │             │     │  CHOOSE:       │   ││  AUTO  ││PENDING │
                 │             │     │  - SMS         │   ││APPROVE ││ ADMIN  │
                 │             │     │  - Messenger   │   ││        ││ REVIEW │
                 │             │     │  - Call        │   │└───┬────┘└───┬────┘
                 │             │     └────────┬───────┘   │    │         │
                 │             │              │           │    │         ▼
                 │             │              │           │    │  ┌──────────────┐
                 │             │              │           │    │  │  WAIT FOR    │
                 │             │              │           │    │  │  ADMIN       │
                 │             │              │           │    │  │  APPROVAL    │
                 │             │              │           │    │  └──────┬───────┘
                 │             │              │           │    │         │
                 │             │              │           │    └─────┬───┘
                 │             │              │           │          │
                 │             │              └───────────┘          ▼
                 │             │                     │      ┌────────────────┐
                 │             │                     │      │  LISTING       │
                 │             │                     ▼      │  POSTED!       │
                 │             │                ╱────────╲  └────────┬───────┘
                 │             │              ╱            ╲         │
                 │             │            ╱   DID YOU     ╲   NO   ▼
                 │             │            ╲   STAY THERE? ╱──────┐╱────────╲
                 │             │             ╲              ╱       │╲  WANT TO ╲
                 │             │               ╲──────────╱         │ ╲ MANAGE? ╱
                 │             │                     │ YES          │  ╲       ╱
                 │             │                     │              │   ╲─────╱
                 │             │                     ▼              │     │YES
                 │             │            ┌────────────────┐      │     │
                 │             │            │  LEAVE REVIEW: │      │     ▼
                 │             │            │  - Rate 1-5    │      │┌──────────┐
                 │             │            │  - Comment     │      ││  VIEW MY │
                 │             │            └────────┬───────┘      ││ LISTINGS │
                 │             │                     │              │└─────┬────┘
                 │             │                     ▼              │      │
                 │             │            ┌────────────────┐      │      ▼
                 │             │            │  SUBMIT        │      │ ╱────────╲
                 │             │            │  REVIEW        │      │╱  EDIT OR ╲
                 │             │            └────────┬───────┘      │╲  DELETE? ╱
                 │             │                     │              │ ╲        ╱
                 │             │                     │              │  ╲──────╱
                 │             │                     │              │   │  │
                 │             │                     │              │NO │  │YES
                 │             │                     │              │   │  │
                 │             │                     └──────────────┘   │  ▼
                 │             │                            │           │┌──────┐
                 │             │                            │           ││ EDIT │
                 │             │                            │           ││  OR  │
                 │             │                            │           ││DELETE│
                 │             │                            │           │└──┬───┘
                 │             │                            │           │   │
                 │             │                            ▼           │   │
                 │             │                   ┌────────────────┐  │   │
                 │             │                   │  CONTINUE      │  │   │
                 │             │                   │  BROWSING/     │◄─┴───┘
                 │             │                   │  MANAGING      │
                 │             │                   └────────┬───────┘
                 │             │                            │
                 │             └────────────────────────────┘
                 │                                          │
                 │                                          │
═══════════════════════════════════════════════════════════════════════════════
                                      GUEST FLOW
═══════════════════════════════════════════════════════════════════════════════
                 │                                          │
                 └──────────────────┬───────────────────────┘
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

## KEY CORRECTIONS:

### 1. **GUEST FLOW:**
- ✅ **TAMA:** "Continue as Guest" button is available sa:
  - **LOGIN PAGE** (or browse first)
  - **SIGN UP PAGE** (or browse first)
- Both Login and Sign Up pages may guest option

### 2. **ADMIN LOGIN:**
- ✅ **TAMA:** Separate admin login link
- Admin does NOT sign up
- Admin login is separate from student/landlord selection

### 3. **EMAIL vs MOBILE SIGNUP:**
- ✅ **EMAIL** → OTP verification required
- ✅ **MOBILE** → DIRECT account creation (NO OTP)

### 4. **SIGN UP FLOW:**
- Only Tenant (Student) or Landlord can sign up
- Admin cannot sign up (pre-existing accounts only)
- Guest is "browse without signing up" option

### 5. **LANDLORD POSTING:**
- Landlord can post ONLY after admin approval
- Security check prevents unapproved landlords
- Admin posts are auto-approved

## GUEST LIMITATIONS:
- ✅ **CAN:** Browse, Search, Filter, Map View, View property details, View reviews
- ❌ **CANNOT:** Contact landlords, Leave reviews, Post listings, Use AI Match, Add to favorites

## SECURITY CHECKPOINTS:
1. **Sign Up** → OTP for email only, mobile direct
2. **Landlord Approval** → Admin must approve before posting
3. **Post Property** → Must be approved landlord
4. **Edit Property** → Must be approved landlord
5. **Admin Actions** → Only admin role access
