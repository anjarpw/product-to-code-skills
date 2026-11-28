# Clean Code: 20 concepts

From *Clean Code* (2008) by Robert C. Martin: how the code inside a module should read. Each point has three do's and three don'ts. Treat them as heuristics, not laws: several don'ts are about overdoing a principle.

[Back to the project overview](../../../README.md) · Next: [Clean Architecture](clean-architecture.md)

## Contents
- [1.1 Intention-revealing names](#11-intention-revealing-names)
- [1.2 One word per concept](#12-one-word-per-concept)
- [1.3 Small functions](#13-small-functions)
- [1.4 Do one thing, at one level of abstraction](#14-do-one-thing-at-one-level-of-abstraction)
- [1.5 Few arguments](#15-few-arguments)
- [1.6 No hidden side effects](#16-no-hidden-side-effects)
- [1.7 Command-query separation](#17-command-query-separation)
- [1.8 Don't repeat yourself](#18-dont-repeat-yourself)
- [1.9 Comments explain why](#19-comments-explain-why)
- [1.10 Readable formatting](#110-readable-formatting)
- [1.11 Objects hide data, structures expose it](#111-objects-hide-data-structures-expose-it)
- [1.12 Law of Demeter](#112-law-of-demeter)
- [1.13 Exceptions over error codes](#113-exceptions-over-error-codes)
- [1.14 Don't return or pass null](#114-dont-return-or-pass-null)
- [1.15 Errors carry context](#115-errors-carry-context)
- [1.16 Wrap third-party code](#116-wrap-third-party-code)
- [1.17 Clean tests (F.I.R.S.T.)](#117-clean-tests-first)
- [1.18 Small, cohesive classes](#118-small-cohesive-classes)
- [1.19 Simple design](#119-simple-design)
- [1.20 The Boy Scout rule](#120-the-boy-scout-rule)

### 1.1 Intention-revealing names
A name says why something exists, what it does and how it is used.

| Do | Don't |
|---|---|
| `elapsedDays`, `activeReviewers` | `d`, `list2`, `data` |
| Name booleans as questions: `isPublished`, `hasReviews` | `flag`, `status2`, `check` |
| Rename when the meaning changes | Encode types or scope in names: `strName`, `arrUsers`, `m_count` |

### 1.2 One word per concept
The same idea always gets the same word, and different ideas get different words.

| Do | Don't |
|---|---|
| Use `find` for every repository read | `fetchUser`, `getRestaurant` and `retrieveReview` side by side |
| Use the business's words from the glossary, such as `listing` | Invent synonyms (`item`, `entry`, `record`) for the same thing |
| Keep distinct verbs distinct: `add` to a collection, `create` a new entity | Use `add` both for appending to a list and for summing numbers |

### 1.3 Small functions
A function is short enough to understand at a glance.

| Do | Don't |
|---|---|
| Extract a commented block into `validateOpeningHours()` | Write a 200-line function divided by section comments |
| Use guard clauses to keep nesting to one or two levels | Build arrow-shaped code with five nested `if`s |
| Let the function's name replace the comment | Split so finely that following one flow takes ten jumps |

### 1.4 Do one thing, at one level of abstraction
A function either orchestrates steps or does one detailed step, not both.

| Do | Don't |
|---|---|
| `handleRegister` calls `parseInput`, `register` and `respond` | Mix `JSON.parse`, password hashing and SQL in one function |
| Keep high-level steps together and push details into helpers | Put a business step next to low-level string manipulation |
| Extract another function if you can name it without restating the code | Name functions `processAndSave` or `validateAndSend` |

### 1.5 Few arguments
Zero to two arguments is ideal; more usually means a missing type.

| Do | Don't |
|---|---|
| `createRestaurant(input: NewRestaurant)` | `createRestaurant(name, address, city, cuisines, photo, ownerId)` |
| Split a flag into two functions: `publish()` and `unpublish()` | Pass a boolean that switches behaviour: `render(true)` |
| Use an options object for optional settings | Use output arguments that the function fills in: `fill(result)` |

### 1.6 No hidden side effects
A function does only what its name promises.

| Do | Don't |
|---|---|
| `checkPassword()` only returns whether the password matches | Let `checkPassword()` also start a session |
| Return a new value instead of changing the input | Sort or modify an array the caller passed in |
| Put a visible effect in the name, or better, split it out | Write a `getUser()` that creates the user when missing |

### 1.7 Command-query separation
A function either changes state or answers a question.

| Do | Don't |
|---|---|
| `isAvailable(slot)` answers; `reserve(slot)` changes state | `set(key, value)` that also reports whether the key existed |
| Make queries safe to call twice | Let a read silently update a "last viewed" timestamp |
| Allow a clearly named exception where atomicity needs it, such as `insertIfAbsent` | Hide writes inside functions named `get`, `is` or `has` |

### 1.8 Don't repeat yourself
Each piece of knowledge has one authoritative place.

| Do | Don't |
|---|---|
| Share one validation schema between the API and the form | Copy the same rules into the frontend and the backend |
| Define `MAX_RATING = 5` once | Scatter the literal `5` across eight files |
| Wait for the third repetition before abstracting | Merge two similar-looking functions that change for different reasons |

### 1.9 Comments explain why
Code says what and how; comments say why, warn, or state a contract.

| Do | Don't |
|---|---|
| `// The provider retries webhooks, so this must be idempotent` | `// increment i` above `i++` |
| Document public APIs and surprising constraints | Keep commented-out code; version control already has it |
| Write `TODO` with a ticket reference | Keep journal comments ("changed by X on date") or stale comments |

### 1.10 Readable formatting
Related code sits together, and a file reads top-down.

| Do | Don't |
|---|---|
| Put high-level functions first and their helpers below | Scatter helpers randomly through the file |
| Auto-format with a tool (Prettier, gofmt) and enforce it in CI | Argue about style in code review |
| Use blank lines to separate ideas | Mix formatting changes and logic changes in one commit |

### 1.11 Objects hide data, structures expose it
Objects expose behaviour; data structures expose fields. Avoid hybrids.

| Do | Don't |
|---|---|
| `order.cancel()` enforces the cancellation rules | Set `order.status = "cancelled"` from a controller |
| Keep DTOs as plain data without methods | Expose public fields and business methods that callers can bypass |
| Choose deliberately: objects when you add types often, data plus functions when you add operations often | Generate a getter and setter for every field by default |

### 1.12 Law of Demeter
A unit talks only to its direct collaborators.

| Do | Don't |
|---|---|
| `order.shippingCity()` | `order.getCustomer().getAddress().getCity()` |
| Pass what is needed: `notify(email)` | Pass the whole `user` to use one field |
| Chain freely on one fluent object: `query.where(...).limit(10)` | Reach through returned objects to command their internals |

### 1.13 Exceptions over error codes
Signal errors so the happy path stays readable.

| Do | Don't |
|---|---|
| `throw notFound("Restaurant", id)` | Return `-1` or `false` to mean failure |
| Follow the language's idiom: `(value, error)` in Go, `Result` in Rust | Use `panic` in Go for ordinary, expected errors |
| Turn errors into responses in one place, such as a route wrapper | Leave empty `catch {}` blocks |

### 1.14 Don't return or pass null
Null forces checks everywhere and causes crashes far from the cause.

| Do | Don't |
|---|---|
| Return `[]` when there are no results | Return `null` for an empty list |
| Make absence explicit in the type, such as `Optional<Rating>` or `Rating?` | Pass `null` to mean "use the default" |
| Turn on strict null checks | Silence the compiler with the `!` non-null assertion |

### 1.15 Errors carry context
An error says what failed and with which input.

| Do | Don't |
|---|---|
| "Restaurant r42 not found" | "Error occurred" |
| Wrap with the cause: `fmt.Errorf("load user %s: %w", id, err)`, or `{ cause }` in JavaScript | Throw a new error and lose the original |
| Keep secrets out of error messages | Log passwords, tokens or full request bodies with an error |

### 1.16 Wrap third-party code
External APIs stay at your boundary, behind your own interface.

| Do | Don't |
|---|---|
| Depend on your own `PasswordHasher` interface | Import a vendor SDK in thirty files |
| Map library types to your types at the boundary | Let a payment provider's `Charge` object flow into the domain |
| Write small tests of the library behaviour you rely on | Wrap the standard library or stable framework basics for no reason |

### 1.17 Clean tests (F.I.R.S.T.)
Tests are Fast, Independent, Repeatable, Self-validating and Timely.

| Do | Don't |
|---|---|
| Run unit tests in milliseconds, without network | Call real external APIs from unit tests |
| Let each test create its own data | Depend on test order or shared mutable state |
| Name tests by behaviour: "rejects a rating above 5" | Name them `test1`, or need someone to read logs to see if they passed |

### 1.18 Small, cohesive classes
A class has one responsibility, and its methods use its fields.

| Do | Don't |
|---|---|
| Keep `ReviewService` and `RatingService` separate | Build a `RestaurantManager` that does everything |
| Check that most methods use most fields | Keep a class whose methods fall into two groups using different fields |
| Describe the class in one sentence without "and" | Create `Utils` or `Helper` dumping grounds |

### 1.19 Simple design
Kent Beck's rules, in order: passes the tests, reveals intent, no duplication, fewest elements.

| Do | Don't |
|---|---|
| Write the test, make it pass, then refactor | Build a plugin system "for later" |
| Delete dead code and unused parameters | Add an interface with one implementation and no test that needs it |
| Prefer clear names over fewer lines | Write clever one-liners that are hard to read |

### 1.20 The Boy Scout rule
Leave the code a little cleaner than you found it.

| Do | Don't |
|---|---|
| Rename one unclear variable in code you are touching | Do a large unrelated refactor inside a feature change |
| Put the cleanup in its own commit | Mix the cleanup with the behaviour change |
| Add a missing test around the code you change | Leave a known problem without at least a ticket |
