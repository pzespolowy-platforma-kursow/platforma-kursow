const StarRating = ({ avgRating, ratingCount }) => {
    if (avgRating == null) return null
    const full = Math.floor(avgRating)
    const hasHalf = avgRating - full >= 0.5
    return (
        <div className="flex items-center gap-x-1 text-sm">
            <div className="flex">
                {[1, 2, 3, 4, 5].map(i => (
                    <span
                        key={i}
                        className={i <= full ? 'text-open-know-secondary' : (i === full + 1 && hasHalf ? 'text-open-know-secondary opacity-50' : 'text-gray-300')}
                    >
                        ★
                    </span>
                ))}
            </div>
            <span className="text-black font-medium">{avgRating.toFixed(1)}</span>
            <span className="text-gray-400">({ratingCount})</span>
        </div>
    )
}

export default StarRating
