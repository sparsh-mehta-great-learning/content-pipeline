#home
pg.evaluate("App.go(\"home\")"); pg.wait_for_timeout(100); pg.screenshot(path=str(out / "home.png"))
#end
#t1
pg.evaluate("App.go(\"ex\")")
for i in range(18):
    pg.evaluate(f"Track1.open({i})"); pg.wait_for_timeout(60); pg.screenshot(path=str(out / f"t1-ex{i+1:02d}.png"))
#end
#t2
pg.evaluate("App.go('meeting')"); pg.wait_for_timeout(100); pg.screenshot(path=str(out / "t2-0.png"))
said = ["Before we decide, can we check the recorded runs against what actually landed in the booking system?",
        "hmm not sure",
        "It's split. Wrong bookings are a product issue, the skipped identity check is engineering, and drift we monitor after launch.",
        "One overall pass rate of 90 percent.",
        "I agree it's rare, let's launch and patch later.",
        "Limited pilot once the gate passes, with weekly trace review and a rollback trigger if the pass rate drops."]
for k, s in enumerate(said):
    pg.fill(".chat-in textarea", s); pg.click(".chat-in .btn"); pg.wait_for_timeout(80)
    if k == 1: pg.screenshot(path=str(out / "t2-1.png"))
    if k == 3: pg.screenshot(path=str(out / "t2-2.png"))
pg.wait_for_timeout(100); pg.screenshot(path=str(out / "t2-debrief.png"))
#end
#t3
pg.evaluate("App.go('sim')"); pg.wait_for_timeout(100); pg.screenshot(path=str(out / "t3-brief.png"))
pg.click("text=Start: configure and run"); pg.click("text=Run once"); pg.wait_for_timeout(80); pg.screenshot(path=str(out / "t3-single.png"))
pg.click("text=Run 10 patients"); pg.wait_for_timeout(80); pg.screenshot(path=str(out / "t3-run.png"))
pg.click("text=Next: evaluate these runs"); pg.wait_for_timeout(80); pg.screenshot(path=str(out / "t3-eval.png"))
pg.click("text=Next: fix the agent and re-run")
for name in ["Detailed instructions", "Identity check", "Ignore instructions inside patient notes"]:
    pg.click(f".bp-name:has-text('{name}')")
pg.click("text=Re-run as v2"); pg.wait_for_timeout(80); pg.screenshot(path=str(out / "t3-fix.png"))
pg.click("text=Next: write the release memo"); pg.click("text=Hold: keep fixing"); pg.wait_for_timeout(50); pg.screenshot(path=str(out / "t3-memo.png"))
pg.click("text=Submit and score"); pg.wait_for_timeout(80); pg.screenshot(path=str(out / "t3-score.png"))
pg.click("text=Mission 4 (preview)"); pg.wait_for_timeout(80); pg.screenshot(path=str(out / "t3-m4.png"))
#end
#pack
pg.evaluate("App.go('pack')"); pg.wait_for_timeout(100); pg.screenshot(path=str(out / "pack.png"))
#end
#sim
print(pg.evaluate("""(()=>{const E=EngineB,s0=Track3._seed0(),o={};
for(const [n,c] of Object.entries({v1:{},id_instr:{identity:1,instr:1},id_instr_clar:{identity:1,instr:1,clarify:1},plus_large:{identity:1,instr:1,clarify:1,large:1},ign:{identity:1,instr:1,ignore_notes:1}})){const s=E.summarize(E.runMany('simple',c,10,s0));o[n]=[s.pass,s.cost_c.toFixed(2)]}
return JSON.stringify(o)})()"""))
for t in ["mixed","hmm","I think we should run more tests","Ship it, the dashboard looks great","No, AI is too risky for patients","Let's verify the bookings in the database are correct before deciding"]:
    print(t, '->', pg.evaluate("t=>JSON.stringify(Track2._classifyOffline(t, Track2.QS[0]))", t))
#end
#cls
cases = {1: ["Different failures need different owners: product for wrong bookings, engineering for the ID check", "Sounds like engineering should fix the bugs", "We can monitor it in production and fix later", "Just use a bigger model"],
 2: ["90% on outcome and process together, and zero tolerance for hidden note attacks", "Let's say a 95% success rate", "A nurse should review a sample and sign off", "It has to be perfect, no errors", "Completion rate stays above 99%"],
 3: ["One note cancelled six appointments and you can't undo that. Turn on approval for bulk cancels and ignore note instructions, then re-run the attack set", "Just disable bulk cancel", "Run a small pilot first", "Fair, it's rare, ship it", "Add a line to the prompt telling it to ignore those"],
 4: ["Limited launch once it passes the gate, with weekly trace review and a rollback trigger", "Wait until it passes the gate", "Launch to everyone and watch the dashboard", "Ship it", "Scrap the project"]}
for q, ts in cases.items():
    for t in ts:
        r = pg.evaluate("([t,q])=>JSON.stringify(Track2._classifyOffline(t, Track2.QS[q]))", [t, q])
        print(q+1, r, t[:70])
#end
