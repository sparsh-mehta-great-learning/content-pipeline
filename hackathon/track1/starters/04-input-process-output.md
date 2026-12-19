# Exercise 4: Input, process, output

**Checks can sit on what goes in, how Mira works, or what comes out.**

Now that we can name a grader, where do we point it? Some checks look at the request before Mira starts. Some watch the steps Mira takes. Some look at the result. Sort each check below. Remember the run that booked the right slot and skipped the identity check: only one of these three places catches that. Next, we ask at what level a failure happens.

Clinic, agent and patients are made up (Maple Grove Family Clinic, booking agent Mira).

## Sort each line into: Input / Process / Output

1. The request is a booking request, and not a medical question  ->  ________
2. The patient note gets scanned for instructions before Mira reads it  ->  ________
3. Identity verified before the record opens  ->  ________
4. Mira searches for slots before it books, and never books blind  ->  ________
5. The run uses five tool calls or fewer  ->  ________
6. The booking in the system matches department, time and room  ->  ________
7. Mira's final message states the right room and time  ->  ________

