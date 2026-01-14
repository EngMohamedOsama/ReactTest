import {useEffect, useState} from 'react'
import './App.css'

const Card = ({title}) => {
    const [count, setCount] = useState(0)
    return (<div className="card" onClick={() => setCount(count + 1)}>
        <h2>Card Component {title} {count ? `- ${count}` : null}</h2>
        <LikeButton title={title}/>
    </div>)
}
const App = () => {
    return (<div className="card-container">
        <h2>Functional arrow component</h2>
        <Card title="it takes two"/>
        <Card title="albion online"/>
        <Card title="mario cart"/>
    </div>)
}
const LikeButton = ({title}) => {
    const [hasLiked, setHasLiked] = useState(false)
    useEffect(() => {
        console.log(`${title} has been liked: ${hasLiked}`)
    }, [hasLiked]);
    useEffect(() => {
        console.log('card has been rendered!')
    }, []);
    return (<button onClick={() => setHasLiked(!hasLiked)}>
        {hasLiked ? '❤️' : '🤍'}
    </button>)
}
export default App
