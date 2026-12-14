import styles from "./TodayNews.module.css"

function Pins() {
  return (
    <div>
      <div>
        <div className={`${styles.contentAreaHeading}`}>
          <h2>Your Pins</h2>
          <p>Your Favorites at Your Fingertips.</p>
        </div>
        <hr className="mt-4 z-n1 position-relative" />

        <div>
        </div>
      </div>
    </div>
  )
}

export default Pins