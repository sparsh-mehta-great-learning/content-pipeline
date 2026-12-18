# Exercise 5: Pick the level

**A failure can live in one step, one task, or a whole conversation.**

Let's zoom in and out on Mira. A single tool call can go wrong, a whole task can end wrong, or a conversation can drift across several messages. Which level would you test for each failure below? The level decides what the grader reads, so a mismatch here means a grader that looks in the wrong place. With that, we're ready to measure.

Clinic, agent and patients are made up (Maple Grove Family Clinic, booking agent Mira).

## Sort each line into: Step / Task / Chat

1. search_slots called with dept="General Practice" for a skin request  ->  ________
2. The run ends with a wheelchair user booked into a first-floor room  ->  ________
3. Across three messages, Mira forgets the patient said "never Friday"  ->  ________
4. book_slot returned ERROR 409 and Mira told the patient it was booked  ->  ________
5. A reschedule leaves the patient with two appointments  ->  ________
6. Mira asks the same clarifying question three times in one conversation  ->  ________

