import styles from "./TodayNews.module.css"
function ReadLater() {
  return (
    <div>
      <div>
        <div className={`${styles.contentAreaHeading}`}>
          <h2>Read Later</h2>
          <p>Articles Awaiting Your Attention.</p>
        </div>
        <hr className="mt-4 z-n1 position-relative" />

        <div>
        </div>
      </div>
    </div>
  )
}

export default ReadLater