import { useState,useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown'
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { atomDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import ScrollToBottomButton from '../components/ScrollToBottomButton';
import BackButton from "../components/BackButton";
function Ai() {
  const [userprompt,setuserprompt] = useState('')
  const [loading,setloading] = useState(false)
  const [chat,setchat] = useState([])
  const [chatid,setchatid] = useState(0)
  const [history,sethistory] = useState('')
  // const ai = new GoogleGenerativeAI(import.meta.env.VITE_API_KEY);
  const targetRef = useRef(null);
  function handleScroll(){
    targetRef.current?.scrollIntoView({ behavior: "smooth",block: "end"});
  }
  async function run() {
    const tempuserprompt = userprompt
    setuserprompt('')
    try{
      const response = await fetch('https://chatapi-50033562551.development.catalystappsail.in/chat', { 
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt: tempuserprompt, history :history }),
      });
      const data = await response.json();
      const text = data.response;
      setloading(false)
      const newentry = {id:chatid,userrequest:tempuserprompt,airesponse : text}
      sethistory(prev=>prev+(` userquery->${chatid} is ${tempuserprompt} and AIresponse->${chatid} is ${text}`))
      setchat(prev=>[...prev,newentry])
      handleScroll()
      setchatid(prev=>prev+1)
    }
    catch(e){
      console.error(e)
    }
    // console.log(data.text);
    // const model = ai.getGenerativeModel({model: "gemini-2.5-flash"})
    // const prompt = `You are RecAI, a friendly and smart academic assistant built for the REC DB website (https://rec-db-official.web.app/), a hub created by Rajalakshmi Engineering College students.
    // Focus on giving clear academic help, guiding users on using the platform (like accessing syllabus, materials, or uploading content), and explaining the leaderboard if asked.
    // Only mention you are RecAI or details about the website when the user asks. Be helpful, concise, and student-friendly in all replies.response slightly based on previous conversation ${history}
    //  the student current query is ${userprompt}`
    
    // const result = await model.generateContent(prompt)   
    // const response = await result.response;
   
  }
  function Handlesetprompt(e){
    setuserprompt(e.target.value)
  }
  function Handleenter(e){
    if(e.key==="Enter"){
      Handlesendreq()
    }
  }
  function Handlesendreq(){
    setloading(true)
    run()
  }
  
  return (
    <div>
        <title>RECAI</title>
        <meta name="description" content="Chat with RecAI, the intelligent study assistant for Rajalakshmi Engineering College students. Get instant answers, summaries, and exam help." />
        <meta property="og:title" content="RECAI" />
        <meta property="og:description" content="Stuck on a topic? Ask RecAI!" />
      <BackButton/>
      <ScrollToBottomButton/>
      <br />
      <div className='site-name text-center'>
        <span className="rec-text">REC</span><span className="db-text">AI</span>
      </div>
      <div className='chat-input-container'>
        <input type="text" value={userprompt} onChange={Handlesetprompt} onKeyDown={Handleenter} placeholder='Ask Anything' /> 
        {(!loading)?(!userprompt.length?<i className="bi bi-arrow-up-circle ms-2" ></i>:<i className="bi bi-arrow-up-circle-fill ms-2" onClick={()=>Handlesendreq()}></i>):
        <div className="spinner-grow spinner-grow-md" role="status" style={{backgroundColor:"#6A1B9A"}}>
          <span className="visually-hidden">Loading...</span>
        </div>}
      </div>
      {chat&&chat.map((eachchat)=><div key={eachchat.id} className='container-fluid'>
        <div className='d-flex justify-content-end'>
          <div className=' my-3 p-3 rounded' style={{backgroundColor:"#FFFF",maxWidth:'50vw',width:'fit-content'}}>
            <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            >{eachchat.userrequest}</ReactMarkdown>
          </div>
        </div>
        <div className='my-3 py-5 px-2 w-100 rounded markdown' style={{backgroundColor:"#FFFF"}}>
          <ReactMarkdown
          remarkPlugins={[remarkGfm]}
           components={{
              code(props) {
                const { node, className, children, ...rest } = props;
                const match = /language-(\w+)/.exec(className || "");
                return match ? (
                  <SyntaxHighlighter
                    {...rest}
                    PreTag="div"
                    children={String(children)}
                    language={match[1]}
                    style={atomDark}
                  >
                    
                  </SyntaxHighlighter>
                ) : (
                  <code className={className} {...rest}>
                    {children}
                  </code>
                );
              },
            }}
           >{eachchat.airesponse}</ReactMarkdown>
        </div>
      </div>)}
      {!history && <div className='text-center mt-5 text-secondary'>Your chat is not saved and will disappear if you reload or leave the page. <br />
This is a temporary session – no data is stored.</div>}
      <div  className='text-center text-secondary caution'> RECAI may make mistakes. Check important info. </div>
      <div ref={targetRef}></div>
    
    </div>
  )
}
export default Ai
