(() => {
  'use strict';
  const tasks = [
  [
    "email",
    "Email replies",
    30,
    8,
    5,
    "Easy",
    "Draft answers to routine emails",
    "Save one approved reply for a common question. Ask for a new draft using that reply and a sample message.",
    "Check names, dates and promises before you send.",
    "Gmail templates",
    "Outlook templates",
    "a saved email template"
  ],
  [
    "sales",
    "Lead follow-ups",
    10,
    12,
    8,
    "Moderate",
    "Queue the next follow-up",
    "When a lead changes stage, create a reminder with the next action and a draft note. Start with one stage.",
    "Check the last contact, permission to follow up and any opt-outs.",
    "Google Sheets and Calendar",
    "Microsoft Lists and Power Automate",
    "the task rules in your CRM"
  ],
  [
    "reports",
    "Weekly reports",
    2,
    90,
    55,
    "Moderate",
    "Refresh one recurring report",
    "Save the weekly export in a consistent format. Build a pivot table once and refresh the figures from a new export.",
    "Match the totals to the original before adding commentary.",
    "Google Sheets pivot tables",
    "Excel Power Query",
    "a spreadsheet pivot table"
  ],
  [
    "data",
    "Data entry",
    25,
    6,
    3,
    "Moderate",
    "Stop typing the same details twice",
    "Collect three required fields in one form. Send each response to a new row in a test sheet.",
    "Check for missing fields and duplicate records before importing.",
    "Google Forms and Sheets",
    "Microsoft Forms and Excel",
    "a form linked to a spreadsheet"
  ],
  [
    "content",
    "Social content",
    4,
    45,
    30,
    "Easy",
    "Turn one approved idea into drafts",
    "Keep a short brief with your audience, tone and one good example. Ask AI to turn one approved update into two posts.",
    "Verify the claims and edit for your brand before publishing.",
    "Google Docs and an approved AI assistant",
    "Word and an approved AI assistant",
    "ChatGPT or Claude in an approved workspace"
  ],
  [
    "meetings",
    "Meeting notes",
    5,
    20,
    12,
    "Easy",
    "Turn rough notes into actions",
    "Give an approved assistant anonymised notes and ask for a table of decisions, owners and deadlines. Leave unknowns blank.",
    "Confirm each action with the owner before sharing.",
    "Google Docs and an approved AI assistant",
    "OneNote and an approved AI assistant",
    "an approved AI assistant and a notes template"
  ],
  [
    "billing",
    "Invoices",
    12,
    10,
    7,
    "Moderate",
    "Prepare recurring invoices",
    "Choose a repeat service with a stable price. Set up a recurring draft from an approved invoice in your accounting software.",
    "Check the billing period, customer, tax and amount. Keep sending and payments manual.",
    "your accounting software’s recurring drafts",
    "your accounting software’s recurring drafts",
    "your accounting software’s recurring drafts"
  ],
  [
    "support",
    "Customer support",
    20,
    10,
    6,
    "Easy",
    "Sort common support requests",
    "Create one label for a frequent issue. Add a rule that flags matching messages and suggests an approved reply.",
    "Review exceptions, complaints and refund requests yourself.",
    "Gmail filters and templates",
    "Outlook rules and templates",
    "the saved replies in your help desk"
  ]
];
  const $ = sel => document.querySelector(sel);
  const screens = [$('#pick'), $('#timing'), $('#context')];
  const checks = [...document.querySelectorAll('.choice input')];
  const selected = () => tasks.filter((_, i) => checks[i].checked);
  const times = new Map();
  const status = $('.warning');
  const request = $('#request');
  const report = $('#report');
  const minutes = value => {
    const hrs = Math.floor(value/60);
    return [hrs && hrs+'h', (value%60 || !hrs) && (value%60)+'m'].filter(Boolean).join(' ');
  };
  function reveal(target) {
    target.focus({preventScroll:true});
    const anchor = target.closest('#report') || $('#wizard');
    if (anchor.getBoundingClientRect().top < 80 || window.innerWidth <= 900) {
      window.scrollTo({top: window.scrollY + anchor.getBoundingClientRect().top - 95, behavior:'instant'});
    }
  }
  function show(index, focus=true) {
    status.textContent = '';
    $('.workspace').hidden = index===3;
    $('.plan').hidden = index!==3;
    screens.forEach((screen, i) => screen.hidden = index!==i);
    document.querySelectorAll('.meter i').forEach((el,i)=>el.classList.toggle('filled',i<=index));
    $('#stepName').textContent = ['01 / 03   Tasks','02 / 03   Time','03 / 03   Business'][index] || '';
    if (focus) reveal(index===3 ? $('#report h1') : screens[index].querySelector('h2'));
  }
  function reflect() {
    const n = selected().length;
    $('#count').textContent = n+' of 3 selected';
    checks.forEach(el=>el.disabled = n>=3 && !el.checked);
    status.textContent = '';
  }
  $('#pick').addEventListener('change',reflect);
  $('#pick').onsubmit = event => {
    event.preventDefault();
    if (!selected().length) {
      status.textContent = 'Choose at least one task to continue.';
      checks[0].focus();
      return;
    }
    const items = selected().map(([id,label,runs,before,after])=>{
      if(!times.has(id)) {
        const group = document.createElement('fieldset');
        group.innerHTML = '<legend>'+label+'</legend><div class="numbers"></div>';
        ['Times / week','Minutes now','Target minutes'].forEach((name,i)=>{
          const field = document.createElement('label');
          field.textContent = name;
          const input = document.createElement('input');
          Object.assign(input,{type:'number',inputMode:'numeric',min:'1',max:i===0?'10080':'1440',
            required:true,value:[runs,before,after][i],name:id+'-'+i});
          field.append(input);
          group.lastElementChild.append(field);
        });
        times.set(id,group);
      }
      return times.get(id);
    });
    $('#times').replaceChildren(...items);
    show(1);
  };
  function calculate() {
    return selected().map(([id,label,,,,level,goal,step,check,...tools])=>{
      const [runs,before,after]=[...times.get(id).querySelectorAll('input')].map(e=>e.valueAsNumber);
      return {id,label,runs,before,after,level,goal,step,check,tools,saved:runs*(before-after)};
    }).sort((a,b)=>b.saved-a.saved || (a.level===b.level ? 0 : a.level==='Easy' ? -1 : 1));
  }
  $('#timing').onsubmit = event => {
    event.preventDefault();
    const rows = calculate();
    if (rows.reduce((sum,r)=>sum+r.runs*r.before,0)>10080) {
      status.textContent = 'These tasks add up to more than 168 hours a week. Enter one person’s working time without overlapping tasks.';
      return;
    }
    show(2);
  };
  $('#timing').oninput=()=>status.textContent='';
  $('#timing .back').onclick=()=>show(0);
  $('#context .back').onclick=()=>show(1);
  const examples=['a client project','an online order','a campaign','a property viewing','a guest booking','a job estimate','a software subscription','a recent customer request'];
  const roles=['Keep the final check yourself.','Pick one teammate to check the first five results.','Ask one team to run the test and name a reviewer.','Agree on a process owner and review access with your IT team first.'];
  const practice=['Start manually with a saved template and one fictional example.','Try five anonymised examples with a reusable template.','Test the workflow on five cases, including an exception, before connecting systems.'];
  let textPlan = '';
  function render() {
    const fields = $('#context').elements;
    const rows = calculate();
    const weekly = rows.reduce((sum,r)=>sum+Math.max(r.saved,0),0);
    const annual = weekly*48;
    const cost = fields.cost.value;
    const money = new Intl.NumberFormat('en-GB',{style:'currency',currency:fields.currency.value,maximumFractionDigits:2});
    const industry = fields.industry.selectedIndex;
    const statement = weekly ? 'Start with '+rows[0].label.toLowerCase()+'.' : 'Keep your current process for now.';
    const description = weekly ? 'Your biggest opportunity could free up '+minutes(rows[0].saved)+' a week.' : 'Your target times show no saving. Try a smaller step or leave these tasks manual.';
    const metric = (label,value)=>'<div><strong>'+value+'</strong><span>'+label+'</span></div>';
    const cards = rows.map((r,i)=>{
      const saving = r.saved>0 ? minutes(r.saved)+' / week' : r.saved===0 ? 'No time saved' : minutes(-r.saved)+' extra / week';
      return '<section class="task"><div class="task-top"><h3><span>0'+(i+1)+'</span>'+r.label+'</h3><b>'+saving+'</b></div>'+
        '<p class="formula">'+r.runs+' × ('+r.before+' min now − '+r.after+' min target) · '+r.level+' setup</p>'+
        (r.saved<=0?'<p>Leave this task manual unless a short trial shows a benefit.</p>':'')+
        '<h4>'+r.goal+'</h4><p>'+r.step+'</p><p><strong>Suggested tool</strong> '+r.tools[fields.tools.selectedIndex]+'.</p><p><strong>Review</strong> '+r.check+'</p></section>';
    }).join('');
    report.innerHTML = '<div class="kicker">YOUR AUTOMATION PLAN</div><h1 tabindex="-1">'+statement+'</h1><p>'+description+'</p>'+
      '<div class="metrics">'+metric('Potential weekly saving',minutes(weekly))+metric('Potential annual saving',minutes(annual))+
      (cost!=='' ? metric('Annual time value at '+money.format(Number(cost))+'/hr',money.format(annual*Number(cost)/60)):'')+'</div>'+
      '<p class="fine">Weekly saving = repeats × minutes saved per task. Annual estimates use 48 working weeks. We exclude tasks that take as long or longer. Time value excludes setup and software costs. Actual cash savings may differ.</p>'+
      '<div class="task-list">'+cards+'</div><section class="pilot"><h2>Run a one-week test</h2><p>'+
      'Use '+ examples[industry]+' as your example. '+practice[fields.experience.selectedIndex]+' '+roles[fields.size.selectedIndex]+
      ' Time the whole process, including corrections. Compare quality and minutes against your current method. Keep the change only if quality holds and the time saving justifies the cost.</p>'+
      '<p class="fine">Use approved tools and sample data. Keep client details and financial records out of public AI chats.</p></section>';
  }
  function resetRequest() {
    request.hidden=true;
    $('#emailPlan').setAttribute('aria-expanded','false');
    request.reset();
    request.elements.plan.value='';
    $('#request [role=status]').textContent='';
    $('#request button').hidden=false;
  }
  $('#context').onsubmit = event => {
    event.preventDefault();
    resetRequest();
    render();
    show(3);
    textPlan = 'DeCastro Media | '+report.innerText+'\n\nMoving forward, book a free 30-minute strategy call.\n'+$('.call a').href+'\n';
  };
  $('#edit').onclick = ()=>show(2);
  $('#restart').onclick = ()=>{
    screens.forEach(form=>form.reset());
    times.clear();
    $('#times').replaceChildren();
    report.replaceChildren();
    textPlan='';
    resetRequest();
    reflect();
    show(0);
  };
  $('#savePlan').onclick = ()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([textPlan],{type:'text/plain;charset=utf-8'}));
    a.download='DeCastro-Media-Automation-Plan.txt';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  $('#printPlan').onclick=()=>window.print();
  $('#emailPlan').onclick=()=>{
    request.hidden=!request.hidden;
    $('#emailPlan').setAttribute('aria-expanded',String(!request.hidden));
    if(!request.hidden) request.elements.email.focus();
  };
  request.onsubmit=async event=>{
    event.preventDefault();
    const button=$('#request button');
    if(button.disabled || button.hidden) return;
    request.elements.plan.value=textPlan;
    const data=new FormData(request);
    const feedback=$('#request [role=status]');
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),20000);
    const controls=[button, request.elements.email,$('#edit'),$('#restart')];
    controls.forEach(el=>el.disabled=true);
    feedback.textContent='Sending your request…';
    try {
      const result=await fetch(request.action,{method:'POST',body:data,headers:{Accept:'application/json'},credentials:'omit',referrerPolicy:'strict-origin',redirect:'error',signal:controller.signal});
      if(!result.ok || (await result.json()).success!==true) throw new Error();
      feedback.textContent='Request received. Our team will send your copy by email.';
      request.reset();
      request.elements.plan.value='';
      button.hidden=true;
    } catch {
      feedback.textContent='We couldn’t confirm your request. Please try again or download your plan above.';
    } finally {
      clearTimeout(timer);
      controls.forEach(el=>el.disabled=false);
    }
  };
  $('#steps').hidden=false;
  reflect();
  show(0,false);
})();
