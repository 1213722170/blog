import Markdown from 'react-markdown'
import 'katex/dist/katex.min.css'
import 'highlight.js/styles/github.css'
import gfm from 'remark-gfm'
import math from 'remark-math'
import katex from 'rehype-katex'
import highlight from 'rehype-highlight'
import raw from 'rehype-raw'
import {asset} from './model'
export default function Text({source}:{source:string}) {
  return <div className="prose"><Markdown remarkPlugins={[gfm,math]} rehypePlugins={[raw,katex,highlight]}
    components={{
      img:({node,src='',alt='',...rest})=><img {...rest} loading="lazy" alt={alt}
        src={asset(/^(https?:|\/)/.test(src)?src:'/images/posts/'+src)}/>,
      table:({node,...props})=><div className="scroll"><table {...props}/></div>
    }}>{source}</Markdown></div>
}
