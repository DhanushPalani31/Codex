import type { PythonLesson } from "@/lib/python-lessons";

const scenes:Record<string,{nodes:string[];note:string;cycle?:boolean;branch?:boolean}>={
 "meet-python":{nodes:["Your instruction","Python interpreter","Readable output"],note:"Python follows instructions and sends results to output."},
 "variables-and-values":{nodes:["Value","Name: a","Use the name"],note:"Assignment binds a name to the value on its right."},
 "numbers-and-operators":{nodes:["4 + 3 × 2","Multiply first","Result: 10"],note:"Python evaluates operators by precedence."},
 "strings-and-formatting":{nodes:["Message template","Insert value","Finished message"],note:"String formatting places values into a text template."},
 "booleans-and-comparisons":{nodes:["Compare values","True / False","Choose an outcome"],note:"A comparison produces a Boolean value."},
 "if-and-else":{nodes:["Test condition","True → if","False → else"],note:"Only the branch matching the condition runs.",branch:true},
 "for-loops":{nodes:["Sequence","Next item","Loop body"],note:"The loop variable changes as each item is visited.",cycle:true},
 "lists":{nodes:["Index 0","Index 1","Index 2"],note:"Each list slot has a position and stores a value."},
 "functions":{nodes:["Call function","Run function body","Return value"],note:"A call creates work; return sends a result back."},
 "errors-and-debugging":{nodes:["Run risky code","Catch exception","Handle or report"],note:"An exception interrupts normal flow unless handled."},
 "input-and-output":{nodes:["User response","Program value","Printed result"],note:"Input enters the program; output communicates a result."},
 "type-conversion":{nodes:["Text: '12'","Convert with int()","Number: 12"],note:"Conversion changes the value's type before an operation."},
 "logical-operators":{nodes:["Condition A","and / or / not","Boolean result"],note:"Logical operators combine or invert Boolean values."},
 "while-loops":{nodes:["Check condition","Run body","Update state"],note:"The loop checks again after each body pass.",cycle:true},
 "break-and-continue":{nodes:["Loop iteration","Continue / break","Next item or exit"],note:"Continue skips one pass; break exits the loop.",branch:true},
 "list-methods":{nodes:["List before","append / remove","List after"],note:"List methods mutate or inspect an ordered collection."},
 "tuples":{nodes:["Tuple values","Unpack positions","Named variables"],note:"Unpacking assigns each position to its matching name."},
 "dictionaries":{nodes:["Key","Dictionary lookup","Value"],note:"A key locates its associated value."},
 "sets":{nodes:["Repeated values","Set membership","Unique values"],note:"A set retains one copy of each equal value."},
 "function-parameters":{nodes:["Argument","Parameter binding","Function body"],note:"Arguments become local parameter values for the call."},
 "scope-and-lambdas":{nodes:["Local frame","Enclosing scope","Global name"],note:"Python searches name scopes in a defined order."},
 "files-and-context-managers":{nodes:["Open file","Read / write","Close safely"],note:"A context manager reliably releases a resource."},
 "modules-and-packages":{nodes:["Module","Import name","Call reusable code"],note:"Import makes definitions from another module available."},
 "classes-and-objects":{nodes:["Class blueprint","Create instance","Object state"],note:"An object combines its type's behavior and its own data."},
 "inheritance-and-composition":{nodes:["Reusable behavior","Subclass or component","Complete object"],note:"Inheritance specializes a type; composition connects collaborators."},
 "iterators-and-generators":{nodes:["Start execution","Yield one value","Resume on next()"],note:"A generator pauses at yield and continues from that point."}
};

export default function PythonConceptModel({lesson,step}:{lesson:PythonLesson;step:number}){
 const scene=scenes[lesson.slug]||{nodes:["Input","Transform","Result"],note:"Follow the value as Python evaluates each step."};const focus=step===0?0:step===lesson.steps.length-1?scene.nodes.length-1:Math.floor((scene.nodes.length-1)/2);
 return <div className={`python-model ${scene.cycle?"is-cycle":""} ${scene.branch?"is-branch":""}`} role="img" aria-label={`${lesson.title} concept model: ${scene.nodes.join(" then ")}. ${scene.note}`}><div className="python-model-flow">{scene.nodes.map((node,index)=><div className={`python-model-node ${index===focus?"active":""}`} key={node}><small>{String(index+1).padStart(2,"0")}</small><strong>{node}</strong>{index===focus&&<span className="python-model-value">{lesson.steps[step].value}</span>}</div>)}</div><p>{scene.note}</p></div>;
}
