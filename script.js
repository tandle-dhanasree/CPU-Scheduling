const colors = [
"#0d6efd",
"#198754",
"#dc3545",
"#fd7e14",
"#6f42c1",
"#20c997",
"#6610f2",
"#d63384",
"#0dcaf0",
"#ffc107"
];

document
.getElementById("algorithm")
.addEventListener("change", function(){

    document.getElementById("quantumSection").style.display =
    this.value === "RR"
    ? "block"
    : "none";

});

createProcesses();

function createProcesses(){

    let n = parseInt(
        document.getElementById("processCount").value
    );

    let html = "";

    for(let i=1;i<=n;i++){

        html += `
        <div class="row mb-2">

            <div class="col-md-3">
                <label>P${i}</label>
            </div>

            <div class="col-md-9">
                <input
                    type="number"
                    min="1"
                    class="form-control"
                    id="bt${i}"
                    placeholder="Burst Time">
            </div>

        </div>
        `;
    }

    document.getElementById("processInputs").innerHTML = html;
}

function calculate(){

    let n =
    parseInt(document.getElementById("processCount").value);

    let processes = [];

    for(let i=1;i<=n;i++){

        let bt =
        parseInt(document.getElementById(`bt${i}`).value);

        processes.push({
            pid:`P${i}`,
            burst:bt,
            color:colors[(i-1)%colors.length]
        });
    }

    drawInputTable(processes);

    let algo =
    document.getElementById("algorithm").value;

    if(algo==="FCFS"){
        runFCFS(processes);
    }
    else if(algo==="SJF"){
        runSJF(processes);
    }
    else{
        runRR(processes);
    }
}

function drawInputTable(processes){

    let html = `
    <table class="table table-bordered">

    <tr>
        <th>Process</th>
        <th>Burst Time</th>
    </tr>
    `;

    processes.forEach(p=>{

        html += `
        <tr>
            <td>${p.pid}</td>
            <td>${p.burst}</td>
        </tr>
        `;
    });

    html += "</table>";

    document.getElementById("inputTable").innerHTML = html;
}

function runFCFS(processes){

    let wt=[];
    let tat=[];

    wt[0]=0;
    tat[0]=processes[0].burst;

    for(let i=1;i<processes.length;i++){

        wt[i]=wt[i-1]+processes[i-1].burst;
        tat[i]=wt[i]+processes[i].burst;
    }

    buildGantt(processes);

    displayResults(processes,wt,tat);
}

function runSJF(processes){

    let sorted=[...processes]
    .sort((a,b)=>a.burst-b.burst);

    let wt=[];
    let tat=[];

    wt[0]=0;
    tat[0]=sorted[0].burst;

    for(let i=1;i<sorted.length;i++){

        wt[i]=wt[i-1]+sorted[i-1].burst;
        tat[i]=wt[i]+sorted[i].burst;
    }

    buildGantt(sorted);

    displayResults(sorted,wt,tat);
}

function runRR(processes){

    let q =
    parseInt(document.getElementById("quantum").value);

    let rem =
    processes.map(p=>p.burst);

    let complete =
    new Array(processes.length).fill(0);

    let gantt=[];

    let time=0;

    while(true){

        let done=true;

        for(let i=0;i<processes.length;i++){

            if(rem[i]>0){

                done=false;

                let run=Math.min(q,rem[i]);

                gantt.push({
                    pid:processes[i].pid,
                    burst:run,
                    color:processes[i].color
                });

                time += run;

                rem[i]-=run;

                if(rem[i]===0){
                    complete[i]=time;
                }
            }
        }

        if(done) break;
    }

    let wt=[];
    let tat=[];

    for(let i=0;i<processes.length;i++){

        tat[i]=complete[i];
        wt[i]=tat[i]-processes[i].burst;
    }

    buildRRGantt(gantt);

    displayResults(processes,wt,tat);
}

function buildGantt(processes){

    let html='<div class="gantt">';
    let time=0;
    let times=`<div class="timeline"><span>0</span>`;

    processes.forEach(p=>{

        html+=`
        <div class="block"
        style="background:${p.color}">
        ${p.pid}
        </div>
        `;

        time+=p.burst;

        times+=`<span>${time}</span>`;
    });

    html+='</div>';
    times+='</div>';

    document.getElementById("ganttChart").innerHTML=
    html+times;

    createLegend(processes);
}

function buildRRGantt(gantt){

    let html='<div class="gantt">';
    let times='<div class="timeline"><span>0</span>';

    let current=0;

    gantt.forEach(g=>{

        html+=`
        <div class="block"
        style="background:${g.color}">
        ${g.pid}
        </div>
        `;

        current+=g.burst;

        times+=`<span>${current}</span>`;
    });

    html+='</div>';
    times+='</div>';

    document.getElementById("ganttChart").innerHTML=
    html+times;

    createLegend(
        [...new Map(
            gantt.map(g=>[
                g.pid,
                {
                    pid:g.pid,
                    color:g.color
                }
            ])
        ).values()]
    );
}

function createLegend(processes){

    let html='<div class="legend">';

    processes.forEach(p=>{

        html+=`
        <div class="legend-item">

            <div class="color-box"
            style="background:${p.color}">
            </div>

            ${p.pid}

        </div>
        `;
    });

    html+='</div>';

    document.getElementById("legend").innerHTML=html;
}

function displayResults(processes,wt,tat){

    let totalWT=0;
    let totalTAT=0;

    let html=`
    <table class="table table-bordered">

    <tr>
        <th>Process</th>
        <th>Burst Time</th>
        <th>Waiting Time</th>
        <th>Turnaround Time</th>
    </tr>
    `;

    for(let i=0;i<processes.length;i++){

        totalWT+=wt[i];
        totalTAT+=tat[i];

        html+=`
        <tr>
            <td>${processes[i].pid}</td>
            <td>${processes[i].burst}</td>
            <td>${wt[i]}</td>
            <td>${tat[i]}</td>
        </tr>
        `;
    }

    html+='</table>';

    document.getElementById("resultTable").innerHTML=
    html;

    document.getElementById("averages").innerHTML=
    `
    <div class="average-box">
        Average Waiting Time:
        ${(totalWT/processes.length).toFixed(2)}
        <br><br>

        Average Turnaround Time:
        ${(totalTAT/processes.length).toFixed(2)}
    </div>
    `;
}