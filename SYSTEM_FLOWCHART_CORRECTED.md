# CasaFinder System Flowchart (CORRECTED)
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
                                   ▼                   ▼
                              ╱────────╲      ┌────────────────┐
                            ╱            ╲    │  SELECT ROLE:  │
                          ╱   LOGIN AS    ╲   │  - Student     │
                          ╲   ADMIN?      ╱   │  - Landlord    │
                           ╲              ╱    └────────┬───────┘
                             ╲──────────╱               │
                              │      │                  │
                          YES │      │ NO               ▼
                              │      │             ╱────────╲
                              │      │           ╱            ╲
                              │      │         ╱   STUDENT OR  ╲
                              │      │         ╲   LANDLORD?   ╱
                              │      │          ╲              ╱
                              │      │            ╲──┬───┬───╱
                              │      │        Student│ Landlord
                              │      │               │
                              ▼      │               │
                     ┌────────────────┐              │
                     │  ENTER ADMIN:  │              │
                     │  - Username    │              │
                     │  - Password    │              │
                     └────────┬───────┘              │
                              │                      │
                              │      ┌───────────────┼────────────────┐
                              │      │               │                │
                              │      │ STUDENT       │          LANDLORD
                              │      │               │                │
                              │      ▼               ▼                ▼
                              │ ┌────────────┐ ┌────────────┐ ┌────────────┐
                              │ │  ENTER:    │ │  ENTER:    │ │  ENTER:    │
                              │ │ - Username │ │ - Username │ │ - Username │
                              │ │ - Password │ │ -Email/Mob │ │ -Email/Mob │
                              │ └──────┬─────┘ │ - Password │ │ - Password │
                              │        │       └──────┬─────┘ └──────┬─────┘
                              │        │              │              │
                              │        │              ▼              ▼
                              │        │         ╱────────╲     ╱────────╲
                              │        │       ╱            ╲ ╱            ╲
                              │        │     ╱   EMAIL OR    ╱   EMAIL OR  ╲
                              │        │     ╲   MOBILE?     ╲   MOBILE?   ╱
                              │        │      ╲             ╱ ╲           ╱
                              │        │        ╲───┬───┬─╱     ╲──┬──┬─╱
                              │        │     Email │ Mobile  Email│Mobile
                              │        │           │              │
                              │        │  ┌────────┼──────────────┼───────┐
                              │        │  │        │              │       │
                              │        │  ▼        ▼              ▼       ▼
                              │        │┌────────┐┌────────┐┌────────┐┌────────┐
                              │        ││SEND OTP││DIRECT  ││SEND OTP││DIRECT  │
                              │        ││  VIA   ││CREATE  ││  VIA   ││CREATE  │
                              │        ││ EMAIL  ││ACCOUNT ││ EMAIL  ││ACCOUNT │
                              │        │└───┬────┘└───┬────┘└───┬────┘└───┬────┘
                              │        │    │         │         │         │
                              │        │    ▼         │         ▼         │
                              │        │┌────────┐   │    ┌────────┐     │
                              │        ││VERIFY  │   │    │VERIFY  │     │
                              │        ││  OTP   │   │    │  OTP   │     │
                              │        │└───┬────┘   │    └───┬────┘     │
                              │        │    │         │        │         │
                              │        │    └────┬────┘        └────┬────┘
                              │        │         │                  │
                              │        │         ▼                  ▼
                              │        │  ┌──────────────┐   ┌──────────────┐
                              │        │  │ ONBOARDING:  │   │ ONBOARDING:  │
                              │        │  │   SLIDE 1    │   │   SLIDE 1    │
                              │        │  │  - Name      │   │  - Name      │
                              │        │  │  - Age/Gen   │   │  - Gender    │
                              │        │  │  - School    │   │  - Business  │
                              │        │  │  - Mobile    │   │  - Mobile    │
                              │        │  │  - Avatar    │   │  - Avatar    │
                              │        │  └──────┬───────┘   │  - Facebook  │
                              │        │         │           └──────┬───────┘
                              │        │         ▼                  │
                              │        │  ┌──────────────┐         ▼
                              │        │  │ ONBOARDING:  │   ┌──────────────┐
                              │        │  │   SLIDE 2    │   │ ONBOARDING:  │
                              │        │  │ - Preference │   │   SLIDE 2    │
                              │        │  │ - Budget     │   │  - Barangay  │
                              │        │  │ - Location   │   │  - Permit No │
                              │        │  │ - Move-in    │   │  - Years Op  │
                              │        │  │ - Pets       │   └──────┬───────┘
                              │        │  └──────┬───────┘          │
                              │        │         │                  │
                              │        │         ▼                  ▼
                              │        │  ┌──────────────┐   ┌──────────────┐
                              │        │  │SAVE PROFILE  │   │SAVE PROFILE  │
                              │        │  └──────┬───────┘   └──────┬───────┘
                              │        │         │                  │
                              │        └─────────┼──────────────────┘
                              │                  │
                              │                  ▼
                              │             ╱────────╲
                              │           ╱            ╲
                              │         ╱   STUDENT OR  ╲
                              │         ╲   LANDLORD?   ╱
                              │          ╲              ╱
                              │            ╲──┬───┬───╱
                              │        Student│ Landlord
                              │               │
                              │  ┌────────────┼────────────┐
                              │  │                         │
                              │STUDENT FLOW         LANDLORD FLOW
                              │  │                         │
                              │  ▼                         ▼
                              │┌──────────────┐   ┌──────────────┐
                              ││   MAIN       │   │   MAIN       │
                              ││ DASHBOARD    │   │ DASHBOARD    │
                              ││  (Browse)    │   │  (Manage)    │
                              │└──────┬───────┘   └──────┬───────┘
                              │       │                  │
                              │  ┌────┼─────────┐       ▼
                              │  │    │         │  ╱────────╲
                              │  ▼    ▼         ▼╱            ╲  NO
                              │┌──────┐┌──────┐┌──────┐  ACCOUNT  ╲───────┐
                              ││SEARCH││FILTER││  AI  │╲  APPROVED? ╱       │
                              ││      ││      ││MATCH │ ╲          ╱        │
                              │└──┬───┘└──┬───┘└──┬───┘   ╲──────╱          │
                              │   │       │      │            │ YES          │
                              │   └───────┼──────┘            │              │
                              │           │                   │              ▼
                              │           ▼                   │    ┌────────────────┐
                              │  ┌────────────────┐           │    │  WAIT FOR      │
                              │  │  VIEW          │           │    │  ADMIN         │
                              │  │  PROPERTY LIST │           │    │  APPROVAL      │
                              │  └────────┬───────┘           │    └────────┬───────┘
                              │           │                   │             │
                              │           ▼                   │             ▼
                              │  ┌────────────────┐           │    ┌────────────────┐
                              │  │  CLICK         │           │    │  CANNOT POST   │
                              │  │  PROPERTY CARD │           │    │  LISTINGS YET  │
                              │  └────────┬───────┘           │    └────────────────┘
                              │           │                   │
                              │           ▼                   ▼
                              │  ┌────────────────┐   ┌────────────────┐
                              │  │  PROPERTY      │   │  CLICK         │
                              │  │  MODAL OPENS   │   │  POST HOUSING  │
                              │  └────────┬───────┘   └────────┬───────┘
                              │           │                    │
                              │  ┌────────┼─────────┐         ▼
                              │  │        │         │  ┌────────────────┐
                              │  ▼        ▼         ▼  │  FILL FORM:    │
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
                                                           │
═══════════════════════════════════════════════════════════════════════════════
                                      GUEST FLOW
═══════════════════════════════════════════════════════════════════════════════
                                           │
                                 ┌─────────▼─────────┐
                                 │  FROM SIGN UP     │
                                 │  PAGE: CLICK      │
                                 │  "Continue as     │
                                 │   Guest"          │
                                 └─────────┬─────────┘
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
- ❌ **MALI:** Guest option sa landing page
- ✅ **TAMA:** Guest browsing is available FROM SIGN UP PAGE ONLY
- Button: "Continue as Guest" (Browse only)

### 2. **ADMIN LOGIN:**
- ❌ **MALI:** Admin sa role selection with student/landlord
- ✅ **TAMA:** Separate admin login link ("Log In for Admin")
- Admin does NOT sign up - Admin accounts are pre-created

### 3. **EMAIL vs MOBILE SIGNUP:**
- ❌ **MALI:** Both email and mobile need OTP
- ✅ **TAMA:** 
  - EMAIL → OTP verification required
  - MOBILE → DIRECT account creation (NO OTP)

### 4. **SIGN UP FLOW:**
- Only Student or Landlord can sign up
- Admin cannot sign up (pre-existing accounts only)
- Guest is not a signup option, it's a "browse without signing up" option

### 5. **LANDLORD POSTING:**
- Landlord can post ONLY after admin approval
- Security check prevents unapproved landlords from posting/editing
- Admin posts are auto-approved (no waiting)

## SECURITY CHECKPOINTS:
1. **Sign Up** → Account creation + OTP (email only)
2. **Landlord Approval** → Admin must approve before posting
3. **Post Property** → Must be approved landlord (enforced)
4. **Edit Property** → Must be approved landlord (enforced)
5. **Admin Actions** → Only admin role can access admin panel
