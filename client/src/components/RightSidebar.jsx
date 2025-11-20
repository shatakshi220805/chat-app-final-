import React from 'react'
import assets, { imagesDummyData } from '../assets/assets'

const RightSidebar = ({ selectedUser }) => {
  return (
    selectedUser && (
      <div
        className={`bg-[#8185B2]/10 text-white w-full relative overflow-y-scroll ${
          selectedUser ? 'max-md:hidden' : ''
        }`}
      >
        <div className='pt-16 flex flex-col items-center gap-2 text-xs font-light mx-auto'>
          <img
            src={selectedUser?.profilePic || assets.avatar_icon}
            alt=''
            className='w-20 aspect-[1/1] rounded-full'
          />
          <h1 className='px-10 text-xl font-medium mx-auto flex items-center gap-2 mt-3'>
            <span className='w-2 h-2 rounded-full bg-green-500'></span>
            {selectedUser?.fullName || 'Unknown User'}
          </h1>
          <p className='px-10 mx-auto text-sm mt-1 text-gray-300 text-center'>
            {selectedUser?.bio || 'Hi Everyone, I am using QuickChat'}
          </p>
        </div>

        <hr className='border-[#ffffff50] my-4' />

        <div className='px-6 text-xs'>
          <p className='uppercase tracking-wide text-gray-400 mb-3'>Media</p>
          <div className='grid grid-cols-2 gap-3'>
            {imagesDummyData.map((url, index) => (
              <div
                key={index}
                onClick={() => window.open(url)}
                className='cursor-pointer rounded-lg overflow-hidden hover:scale-105 transition-transform duration-200'
              >
                <img
                  src={url}
                  alt=''
                  className='w-full h-[85px] object-cover rounded-md'
                />
              </div>
            ))}
          </div>
        </div>
        <button className='absolute bottom-5 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-purple-400 to-violet-600 text-white border-none text-sm font-light py-2 px-20 rounded-full cursor-pointer'>
            Logout
        </button>
      </div>
    )
  )
}

export default RightSidebar